// src/core/equalizer.ts
import { raisedCosine, applyFilter } from './pulse-shaping';
import { Xoshiro128Plus } from './prng';

export interface EyeDiagramData {
  traces: Float64Array[]; // each trace spans 2 symbol periods (2 * sps samples)
  samplesPerSymbol: number;
  eyeOpening: number;     // vertical opening at optimal sampling instant t = T
  impulseResponse: Float64Array;
}

/**
 * Generate Nyquist Raised-Cosine Eye Diagram Traces (Proakis §9.2)
 */
export function generateEyeDiagram(
  rolloff: number,
  snrDb: number,
  isiStrength: number = 0,
  numTraces: number = 36,
  sps: number = 20,
  seed: number = 0x24681357
): EyeDiagramData {
  const numSyms = numTraces + 8;
  const prng = new Xoshiro128Plus(seed);

  const upsampled = new Float64Array(numSyms * sps);
  for (let i = 0; i < numSyms; i++) {
    upsampled[i * sps] = (prng.nextInt() & 1) === 0 ? 1 : -1;
  }

  const filterSpan = 8; // symbols
  const filterLen = filterSpan * sps + 1;
  const rc = raisedCosine(filterLen, rolloff, 1, sps);

  // Normalize peak of impulse response to 1
  const midIdx = (filterLen - 1) / 2;
  const peak = rc[midIdx] || 1;
  for (let i = 0; i < rc.length; i++) rc[i] /= peak;

  let waveform = applyFilter(upsampled, rc);

  // Optional 2-tap multipath ISI distortion
  if (isiStrength > 0) {
    const distorted = new Float64Array(waveform.length);
    const delay = Math.round(sps * 0.75);
    for (let i = 0; i < waveform.length; i++) {
      const delayed = i >= delay ? waveform[i - delay] : 0;
      distorted[i] = waveform[i] + isiStrength * delayed;
    }
    waveform = distorted;
  }

  // Add AWGN
  const snrLin = Math.pow(10, snrDb / 10);
  const sigma = Math.sqrt(1 / (2 * Math.max(0.1, snrLin))) * 0.4;
  for (let i = 0; i < waveform.length; i++) {
    const u1 = Math.max(1e-12, prng.next());
    const u2 = prng.next();
    waveform[i] += Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
  }

  const traces: Float64Array[] = [];
  const traceLen = 2 * sps;
  const startOffset = midIdx + 2 * sps;
  let minPos = Infinity;
  let maxNeg = -Infinity;

  for (let t = 0; t < numTraces; t++) {
    const offset = startOffset + t * sps;
    if (offset + traceLen >= waveform.length) break;
    const trace = new Float64Array(traceLen);
    for (let j = 0; j < traceLen; j++) {
      trace[j] = waveform[offset + j];
    }
    // Check eye opening at center sample (j = sps)
    const centerVal = trace[sps];
    if (centerVal >= 0) minPos = Math.min(minPos, centerVal);
    else maxNeg = Math.max(maxNeg, centerVal);

    traces.push(trace);
  }

  const eyeOpening =
    minPos < Infinity && maxNeg > -Infinity ? Math.max(0, minPos - maxNeg) : 0;

  return {
    traces,
    samplesPerSymbol: sps,
    eyeOpening,
    impulseResponse: rc,
  };
}

export interface LmsConvergenceResult {
  iterations: Float64Array;
  mseDb: Float64Array;
  weights: Float64Array;
  channelTaps: number[];
  eqBefore: number[];
  eqAfter: number[];
}

/**
 * LMS Adaptive Linear Equalizer (Proakis §10.1-2)
 */
export function simulateLmsEqualizer(
  stepSize: number = 0.04,
  numTaps: number = 9,
  channelSeverity: number = 0.45,
  snrDb: number = 20,
  numIterations: number = 240,
  seed: number = 0xabcdef01
): LmsConvergenceResult {
  const prng = new Xoshiro128Plus(seed);
  // 3-tap frequency-selective channel h = [c_{-1}, 1, c_{+1}] normalized
  const rawCh = [channelSeverity * 0.5, 1.0, channelSeverity];
  const chNorm = Math.sqrt(rawCh.reduce((s, v) => s + v * v, 0));
  const channelTaps = rawCh.map((v) => v / chNorm);

  const txSyms = new Float64Array(numIterations + 20);
  for (let i = 0; i < txSyms.length; i++) {
    txSyms[i] = (prng.nextInt() & 1) === 0 ? 1 : -1;
  }

  const snrLin = Math.pow(10, snrDb / 10);
  const sigma = Math.sqrt(1 / (2 * Math.max(0.5, snrLin)));

  const rxSyms = new Float64Array(txSyms.length);
  for (let n = 0; n < txSyms.length; n++) {
    let y = 0;
    for (let k = 0; k < channelTaps.length; k++) {
      if (n - k >= 0) y += channelTaps[k] * txSyms[n - k];
    }
    const u1 = Math.max(1e-12, prng.next());
    const u2 = prng.next();
    rxSyms[n] = y + Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
  }

  const weights = new Float64Array(numTaps);
  const centerTap = Math.floor(numTaps / 2);
  weights[centerTap] = 1.0;

  const iterations = new Float64Array(numIterations);
  const mseDb = new Float64Array(numIterations);
  const eqBefore: number[] = [];
  const eqAfter: number[] = [];

  const delay = centerTap + 1;
  let smoothMse = 1.0;

  for (let n = delay; n < delay + numIterations; n++) {
    const idx = n - delay;
    iterations[idx] = idx;

    let yHat = 0;
    for (let k = 0; k < numTaps; k++) {
      const rIdx = n - k;
      if (rIdx >= 0) yHat += weights[k] * rxSyms[rIdx];
    }

    const desired = txSyms[n - delay];
    const err = desired - yHat;

    // Exponentially smoothed MSE for clean visualization
    smoothMse = 0.9 * smoothMse + 0.1 * (err * err);
    mseDb[idx] = 10 * Math.log10(Math.max(1e-5, smoothMse));

    if (idx < 50) eqBefore.push(rxSyms[n]);
    if (idx >= numIterations - 50) eqAfter.push(yHat);

    for (let k = 0; k < numTaps; k++) {
      const rIdx = n - k;
      if (rIdx >= 0) {
        weights[k] += stepSize * err * rxSyms[rIdx];
      }
    }
  }

  return {
    iterations,
    mseDb,
    weights,
    channelTaps,
    eqBefore,
    eqAfter,
  };
}
