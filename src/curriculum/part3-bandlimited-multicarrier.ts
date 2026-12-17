// src/curriculum/part3-bandlimited-multicarrier.ts
import { ChapterModule } from './types';

export const PART3_CHAPTERS: ChapterModule[] = [
  {
    id: 'ch09',
    chapterNumber: 9,
    part: 3,
    title: {
      fa: 'مخابرات در کانال‌های باند محدود، نایکوئیست و نمودار چشم',
      en: 'Band-Limited Channels, Nyquist ISI Criterion & Eye Diagram',
    },
    subtitle: {
      fa: 'فیلتر کسینوس بالارفته (RC / RRC)، تداخل بین‌نمادی (ISI) و اکولایزر ZF/MMSE',
      en: 'Raised Cosine (RC/RRC) Pulse Shaping, Zero-ISI & Linear Equalization',
    },
    reference: { chapter: 9, sections: '§9.1–9.5', pages: 'pp. 597–688' },
    overview: {
      fa: 'در کانال‌های واقعی با پهنای باند محدود، پالس‌ها در حوزه زمان پهن می‌شوند و با نمادهای مجاور تداخل بین‌نمادی (ISI) می‌سازند. فصل نهم شرط نایکوئیست برای حذف ISI در لحظات نمونه‌برداری kT و فیلتر کسینوس بالارفته (RC/RRC) را با ضریب رول‌آف α و ابزار حیاتی نمودار چشم بررسی می‌کند.',
      en: 'Chapter 9 addresses band-limited signaling: deriving Nyquist’s criterion for zero intersymbol interference (ISI), Raised-Cosine / Root-Raised-Cosine pulse shaping with roll-off factor α, eye diagrams, MLSE, and linear/DFE equalization.',
    },
    intuition: [
      {
        fa: 'در نمودار چشم، دهانه عمودی باز نشان‌دهنده حاشیه ایمنی در برابر نویز و پهنای افقی چشم نشان‌دهنده تاب‌آوری در برابر جیتر ساعت نمونه‌برداری است.',
        en: 'In an eye diagram, vertical opening indicates noise margin while horizontal width measures robustness against timing jitter.',
      },
      {
        fa: 'کاهش α به سمت صفر پهنای باند را تا حداقل نایکوئیست (1/2T) فشرده می‌کند، اما دنباله‌های زمانی پالس کندتر میرا می‌شوند و چشم به خطای زمان‌بندی بسیار حساس می‌شود.',
        en: 'Lowering α toward 0 saves bandwidth down to the Nyquist minimum, but pulse tails decay slowly and the eye narrows horizontally.',
      },
    ],
    formulas: [
      {
        title: { fa: 'شرط نایکوئیست در حوزه زمان و فرکانس', en: 'Nyquist Criterion for Zero ISI' },
        latex: 'x(nT) = \\begin{cases} 1, & n = 0 \\\\ 0, & n \\neq 0 \\end{cases} \\iff \\sum_{k=-\\infty}^{\\infty} X\\left(f + \\frac{k}{T}\\right) = T',
        explanation: {
          fa: 'پاسخ ضربه کل سیستم در تمام مضارب صحیح دوره نماد غیر از صفر، دقیقاً صفر عبور می‌کند.',
          en: 'Combined pulse response passes cleanly through zero at all nonzero symbol multiples nT.',
        },
        equationRef: 'Proakis Eq. (9.2-5) & (9.2-8)',
      },
      {
        title: { fa: 'پاسخ ضربه فیلتر کسینوس بالارفته (Raised Cosine)', en: 'Raised Cosine Impulse Response' },
        latex: 'x(t) = \\operatorname{sinc}\\left(\\frac{t}{T}\\right)\\frac{\\cos(\\pi \\alpha t / T)}{1 - (2\\alpha t / T)^2}, \\quad W = \\frac{1 + \\alpha}{2T}',
        explanation: {
          fa: 'ضریب α ∈ [0, 1] درصد پهنای باند مازاد را در ازای هموارشدن شکل موج کنترل می‌کند.',
          en: 'Roll-off factor α ∈ [0, 1] trades excess bandwidth for faster time-domain tail decay.',
        },
        equationRef: 'Proakis Eq. (9.2-27)',
      },
    ],
    signalChain: [
      {
        id: 'pulse-filter',
        label: { fa: 'فیلتر شکل‌دهی پالس RC(α)', en: 'Raised-Cosine Filter' },
        role: 'tx',
        description: { fa: 'مشاهده پاسخ ضربه p(t) و عبورهای صفر در مضارب T', en: 'Shows impulse response p(t) with zero crossings at nT' },
        probeView: 'waveform',
      },
      {
        id: 'sampler',
        label: { fa: 'خروجی کانال و نمونه‌بردار', en: 'Channel & Eye Sampler' },
        role: 'rx',
        description: { fa: 'ردهای زمانی سیگنال پایه پیش از آشکارسازی', en: 'Baseband waveform traces entering the symbol slicer' },
        probeView: 'waveform',
      },
    ],
    labMode: 'ch09-nyquist-eye',
    controls: [
      {
        type: 'range',
        key: 'rolloff',
        label: { fa: 'ضریب رول‌آف نایکوئیست (α)', en: 'Nyquist Roll-off (α)' },
        min: 0.05,
        max: 1.0,
        step: 0.05,
        defaultValue: 0.35,
      },
      {
        type: 'range',
        key: 'isiStrength',
        label: { fa: 'شدت اعوجاج چندمسیره (ISI)', en: 'Multipath ISI Distortion' },
        min: 0,
        max: 0.8,
        step: 0.05,
        defaultValue: 0,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت SNR کانال', en: 'Channel SNR' },
        min: 6,
        max: 30,
        step: 1,
        unit: 'dB',
        defaultValue: 22,
      },
    ],
    presets: [
      {
        id: 'open-eye',
        title: { fa: 'چشم کاملاً باز نایکوئیست (α=0.5, ISI=0)', en: 'Wide-Open Nyquist Eye (α=0.5)' },
        description: { fa: 'عبور صفر تمیز و حاشیه ایمنی حداکثری در لحظه t=T', en: 'Zero-ISI crossings yielding maximum vertical and horizontal opening' },
        params: { rolloff: 0.5, isiStrength: 0, snrDb: 24 },
        highlightNodeId: 'pulse-filter',
      },
      {
        id: 'closed-eye-isi',
        title: { fa: 'بسته شدن چشم بر اثر تداخل چندمسیره', en: 'Closed Eye under Severe ISI' },
        description: { fa: 'مشاهده بسته شدن دهانه چشم هنگام حضور اکو و پهنای باند محدود', en: 'Observe severe vertical eye closure caused by multipath echo' },
        params: { rolloff: 0.2, isiStrength: 0.65, snrDb: 16 },
        highlightNodeId: 'sampler',
      },
    ],
  },
  {
    id: 'ch10',
    chapterNumber: 10,
    part: 3,
    title: {
      fa: 'اکولایزرهای تطبیقی (LMS و RLS)',
      en: 'Adaptive Channel Equalization (LMS & RLS)',
    },
    subtitle: {
      fa: 'الگوریتم کمترین میانگین مربعات (LMS)، سرعت همگرایی و تنظیم خودکار ضرایب تپ',
      en: 'Least-Mean-Squares (LMS), Step-Size Stability & Learning Curves',
    },
    reference: { chapter: 10, sections: '§10.1–10.5', pages: 'pp. 689–736' },
    overview: {
      fa: 'وقتی پاسخ کانال از پیش معلوم نیست یا با زمان تغییر می‌کند، گیرنده با یک فیلتر تطبیقی (FIR) و دنباله آموزشی، خطای پیش‌بینی را با الگوریتم نزول گرادیان تصادفی (LMS) یا RLS کمینه کرده و تداخل بین‌نمادی را به‌صورت خودکار خنثی می‌سازد.',
      en: 'Chapter 10 develops adaptive equalizers for unknown or time-varying channels: Zero-Forcing, LMS stochastic gradient descent, convergence bounds vs step size μ, RLS Kalman updates, and blind equalization.',
    },
    intuition: [
      {
        fa: 'اگر گام یادگیری μ خیلی کوچک باشد، اکولایزر دیر یاد می‌گیرد؛ و اگر بیش از حد بزرگ شود، ضرایب فیلتر نوسان یا واگرا می‌شوند.',
        en: 'Too small a step size μ slows convergence, while an excessively large μ causes excess MSE or instability.',
      },
    ],
    formulas: [
      {
        title: { fa: 'قانون به‌روزرسانی ضرایب در الگوریتم LMS', en: 'LMS Tap-Weight Update Equation' },
        latex: '\\mathbf{w}[n+1] = \\mathbf{w}[n] + \\mu\\,e^*[n]\\,\\mathbf{r}[n], \\quad e[n] = d[n] - \\mathbf{w}^H[n]\\mathbf{r}[n]',
        explanation: {
          fa: 'در هر نماد، بردار ضرایب تپ فیلتر به اندازه گام μ در خلاف جهت گرادیان لحظه‌ای خطا اصلاح می‌شود.',
          en: 'Each symbol updates tap weights along the instantaneous negative gradient of squared error.',
        },
        equationRef: 'Proakis Eq. (10.1-13)',
      },
    ],
    signalChain: [
      {
        id: 'mse-curve',
        label: { fa: 'موتور خطا و منحنی یادگیری LMS', en: 'LMS Error & Learning Curve' },
        role: 'rx',
        description: { fa: 'روند افت خطای میانگین مربعات (MSE) برحسب تکرار', en: 'Tracks MSE convergence in dB across iterations' },
        probeView: 'waveform',
      },
      {
        id: 'eq-weights',
        label: { fa: 'بانک ضرایب تپ اکولایزر', en: 'Converged Filter Taps w[n]' },
        role: 'rx',
        description: { fa: 'مقادیر نهایی ضرایب معکوس‌کننده پاسخ کانال', en: 'Final converged FIR tap coefficients' },
        probeView: 'matrix',
      },
    ],
    labMode: 'ch10-adaptive-eq',
    controls: [
      {
        type: 'range',
        key: 'stepSize',
        label: { fa: 'گام یادگیری (μ)', en: 'LMS Step Size (μ)' },
        min: 0.005,
        max: 0.15,
        step: 0.005,
        defaultValue: 0.04,
      },
      {
        type: 'range',
        key: 'channelSeverity',
        label: { fa: 'شدت اعوجاج کانال چندمسیره', en: 'Multipath Channel Severity' },
        min: 0.1,
        max: 0.75,
        step: 0.05,
        defaultValue: 0.45,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت SNR', en: 'SNR' },
        min: 10,
        max: 30,
        step: 1,
        unit: 'dB',
        defaultValue: 22,
      },
    ],
    presets: [
      {
        id: 'optimal-lms',
        title: { fa: 'همگرایی متعادل LMS (μ=0.04)', en: 'Balanced LMS Convergence (μ=0.04)' },
        description: { fa: 'کاهش سریع MSE تا کف نویز کانال طی ~۱۰۰ نماد', en: 'Rapid MSE drop down to channel noise floor within ~100 symbols' },
        params: { stepSize: 0.04, channelSeverity: 0.5, snrDb: 22 },
        highlightNodeId: 'mse-curve',
      },
    ],
  },
  {
    id: 'ch11',
    chapterNumber: 11,
    part: 3,
    title: {
      fa: 'سیستم‌های چندحاملی و OFDM',
      en: 'Multichannel & Multicarrier Modulation (OFDM)',
    },
    subtitle: {
      fa: 'تبدیل IFFT/FFT، پیشوند چرخه‌ای (Cyclic Prefix)، تخصیص توان Water-Filling و PAPR',
      en: 'IFFT/FFT Orthogonal Subcarriers, Cyclic Prefix, Water-Filling & PAPR',
    },
    reference: { chapter: 11, sections: '§11.1–11.2', pages: 'pp. 737–761' },
    overview: {
      fa: 'فصل یازدهم نشان می‌دهد چگونه مالتی‌پلکسینگ تقسیم فرکانسی متعامد (OFDM) یک کانال فرکانس‌گزین پهن‌باند را به N زیرکانال هموار موازی می‌شکند. افزودن پیشوند چرخه‌ای به شرط N_CP ≥ L-1 کانولوشن خطی کانال را به چرخه‌ای تبدیل کرده و اکولایزیشن را به یک ضرب ساده در حوزه فرکانس تقلیل می‌دهد.',
      en: 'Chapter 11 derives multicarrier OFDM: converting a frequency-selective channel into N parallel flat subchannels via IFFT/FFT, eliminating ISI with a Cyclic Prefix (N_CP ≥ L - 1), optimal Water-Filling bit/power loading, and analyzing PAPR.',
    },
    intuition: [
      {
        fa: 'جمع‌شدن N زیرحامل با فازهای تصادفی گاهی قله‌های لحظه‌ای بسیار بزرگی می‌سازد (پدیده PAPR بالا) که می‌تواند تقویت‌کننده توان فرستنده را اشباع کند.',
        en: 'Summing N independent subcarriers occasionally produces high amplitude peaks (high PAPR), stressing transmitter power amplifiers.',
      },
      {
        fa: 'تخصیص توان Water-Filling مثل پرکردن یک ظرف ناهموار با آب است: زیرحامل‌هایی که نویز کمتر (بهره کانال بالاتر) دارند توان و بیت بیشتری می‌گیرند.',
        en: 'Water-filling pours more power and bits into high-SNR subchannels while skipping deeply faded subcarriers.',
      },
    ],
    formulas: [
      {
        title: { fa: 'مدولاسیون OFDM با تبدیل فوریه معکوس', en: 'OFDM IFFT Modulation' },
        latex: 'x[n] = \\frac{1}{\\sqrt{N}}\\sum_{k=0}^{N-1} X[k]\\,e^{j 2\\pi k n / N}, \\quad N_{\\text{CP}} \\ge L - 1',
        explanation: {
          fa: 'تولید تمام زیرحامل‌های متعامد تنها با یک بلوک IFFT و شرط حذف کامل ISI با پیشوند چرخه‌ای.',
          en: 'Synthesizes N orthogonal subcarriers efficiently via IFFT with cyclic prefix ISI protection.',
        },
        equationRef: 'Proakis §11.2-4 & §11.2-5',
      },
      {
        title: { fa: 'نسبت توان قله به میانگین (PAPR)', en: 'Peak-to-Average Power Ratio (PAPR)' },
        latex: '\\text{PAPR} = \\frac{\\max_n |x[n]|^2}{\\mathbb{E}[|x[n]|^2]}',
        explanation: {
          fa: 'معیار کلیدی طراحی تقویت‌کننده خطی فرستنده در سیستم‌های Wi-Fi و 4G/5G.',
          en: 'Critical metric governing power-amplifier backoff in modern OFDM wireless systems.',
        },
        equationRef: 'Proakis §11.2-8',
      },
    ],
    signalChain: [
      {
        id: 'ifft-cp',
        label: { fa: 'مدولاتور IFFT + پیشوند چرخه‌ای', en: 'IFFT + Cyclic Prefix' },
        role: 'tx',
        description: { fa: 'موج زمانی OFDM با کپی‌شدن انتهای فریم در ابتدا', en: 'Time-domain OFDM frame prefixed with tail samples' },
        probeView: 'waveform',
      },
      {
        id: 'fft-eq',
        label: { fa: 'گیرنده FFT و زیرحامل‌ها', en: 'FFT Demodulator & Eq' },
        role: 'rx',
        description: { fa: 'بازگشت نمادهای QPSK زیرحامل‌ها در حوزه فرکانس', en: 'Recovered frequency-domain subcarrier constellation' },
        probeView: 'constellation',
      },
    ],
    labMode: 'ch11-ofdm-waterfill',
    controls: [
      {
        type: 'select',
        key: 'numSubcarriers',
        label: { fa: 'تعداد زیرحامل‌ها (N)', en: 'Subcarriers (N)' },
        options: [
          { value: '16', label: { fa: '16 زیرحامل', en: '16 Subcarriers' } },
          { value: '32', label: { fa: '32 زیرحامل', en: '32 Subcarriers' } },
          { value: '64', label: { fa: '64 زیرحامل (استاندارد)', en: '64 Subcarriers' } },
        ],
        defaultValue: '32',
      },
      {
        type: 'range',
        key: 'cpLength',
        label: { fa: 'طول پیشوند چرخه‌ای (N_CP)', en: 'Cyclic Prefix Length (N_CP)' },
        min: 0,
        max: 16,
        step: 1,
        defaultValue: 8,
      },
      {
        type: 'range',
        key: 'channelTaps',
        label: { fa: 'طول پاسخ ضربه کانال (L)', en: 'Channel Delay Spread (L)' },
        min: 1,
        max: 12,
        step: 1,
        defaultValue: 5,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'توان کل سیستم (Water-Filling)', en: 'Total Power / SNR' },
        min: 2,
        max: 22,
        step: 1,
        unit: 'dB',
        defaultValue: 12,
      },
    ],
    presets: [
      {
        id: 'cp-sufficient',
        title: { fa: 'حذف کامل ISI (N_CP ≥ L-1)', en: 'Zero-ISI Regime (N_CP ≥ L-1)' },
        description: { fa: 'پیشوند چرخه‌ای بزرگ‌تر از تاخیر کانال، زیرحامل‌ها کاملاً متعامد می‌مانند', en: 'Sufficient CP preserves orthogonality and clean frequency taps' },
        params: { numSubcarriers: '32', cpLength: 8, channelTaps: 5, snrDb: 14 },
        highlightNodeId: 'fft-eq',
      },
      {
        id: 'cp-insufficient',
        title: { fa: 'نشت ISI/ICI با پیشوند ناکافی (N_CP = 1)', en: 'Insufficient CP → ICI Distortion' },
        description: { fa: 'کوتاه‌بودن CP باعث تخریب تعامد و پاشیدگی زیرحامل‌ها می‌شود', en: 'Short CP violates circular convolution and introduces ICI' },
        params: { numSubcarriers: '32', cpLength: 1, channelTaps: 8, snrDb: 14 },
        highlightNodeId: 'fft-eq',
      },
    ],
    monteCarloSimType: 'ofdm',
  },
  {
    id: 'ch12',
    chapterNumber: 12,
    part: 3,
    title: {
      fa: 'سیگنال‌های طیف گسترده (Spread Spectrum)',
      en: 'Spread Spectrum Signals (DS-SS, FH-SS & m-Sequences)',
    },
    subtitle: {
      fa: 'دنباله‌های شبه‌تصادفی LFSR، خودهمبستگی دوحالته و سرکوب تداخل‌گر (Jammer)',
      en: 'LFSR PN Sequences, Processing Gain & Narrowband Jammer Suppression',
    },
    reference: { chapter: 12, sections: '§12.1–12.5', pages: 'pp. 762–829' },
    overview: {
      fa: 'فصل دوازدهم نشان می‌دهد چگونه با ضرب سیگنال داده در یک دنباله شبه‌تصادفی پرسرعت (PN) با نرخ تراشه بسیار بالاتر از نرخ بیت، طیف در پهنای باند گسترده پخش می‌شود؛ در گیرنده با ضرب مجدد در همان دنباله هم‌فاز، سیگنال اصلی جمع شده و تداخل‌های باندباریک به اندازه بهره پردازش سرکوب می‌شوند.',
      en: 'Chapter 12 examines Direct-Sequence (DS-SS) and Frequency-Hopped (FH-SS) spread spectrum systems, LFSR maximal-length (m-sequence) generation, two-valued periodic autocorrelation, and narrowband jammer rejection via processing gain Lc.',
    },
    intuition: [
      {
        fa: 'در گیرنده DS-SS، ضرب‌کننده دنباله PN سیگنال مطلوب را فشرده و هم‌زمان تداخل‌گر باندباریک (Jammer) را روی کل پهنای باند پهن می‌کند تا بخش اعظم انرژی آن از فیلتر گیرنده بیرون بماند.',
        en: 'Despreading collapses the desired signal back to narrowband while spreading narrowband jammers across the wideband chip spectrum.',
      },
    ],
    formulas: [
      {
        title: { fa: 'بهره پردازش و حاشیه جمینگ', en: 'Processing Gain & Jamming Margin' },
        latex: 'G_p = \\frac{W}{R} = \\frac{T_b}{T_c} = L_c = 2^m - 1, \\quad \\left(\\frac{J}{S}\\right)_{\\text{max}} = \\frac{G_p}{E_b / N_J}',
        explanation: {
          fa: 'هرچه طول دنباله شبه‌تصادفی L_c بزرگ‌تر باشد، سیستم در برابر تداخل‌گر قوی‌تر مقاوم‌تر است.',
          en: 'Longer PN codes increase processing gain Gp, tolerating stronger narrowband interference.',
        },
        equationRef: 'Proakis §12.2-1 & §12.2-3',
      },
      {
        title: { fa: 'تابع خودهمبستگی چرخه‌ای دنباله m-sequence', en: 'Periodic Autocorrelation of m-Sequence' },
        latex: 'R_{cc}[k] = \\begin{cases} L_c, & k \\equiv 0 \\pmod{L_c} \\\\ -1, & k \\not\\equiv 0 \\pmod{L_c} \\end{cases}',
        explanation: {
          fa: 'قله تیز در تاخیر صفر همگام‌سازی دقیق گیرنده را ممکن می‌کند.',
          en: 'Sharp autocorrelation peak at zero lag enables precise code acquisition.',
        },
        equationRef: 'Proakis §12.2-5',
      },
    ],
    signalChain: [
      {
        id: 'pn-spread',
        label: { fa: 'گسترش‌دهنده PN + تداخل‌گر', en: 'PN Spreader + Jammer' },
        role: 'channel',
        description: { fa: 'ضرب بیت‌ها در تراشه‌های LFSR و افزوده‌شدن تداخل‌گر', en: 'Data modulated by PN chips plus narrowband jammer' },
        probeView: 'waveform',
      },
      {
        id: 'despread',
        label: { fa: 'فشرده‌ساز گیرنده (Despread)', en: 'Correlator Despreader' },
        role: 'rx',
        description: { fa: 'حذف کد PN و سرکوب تداخل به اندازه Lc', en: 'Recovers bit polarity while suppressing jammer by Lc' },
        probeView: 'waveform',
      },
    ],
    labMode: 'ch12-spread-spectrum',
    controls: [
      {
        type: 'select',
        key: 'pnDegree',
        label: { fa: 'درجه شیفت‌رجیستر LFSR (طول Lc)', en: 'LFSR Degree (Length Lc)' },
        options: [
          { value: '3', label: { fa: 'm = 3 (Lc = 7 chips)', en: 'm = 3 (Lc = 7)' } },
          { value: '4', label: { fa: 'm = 4 (Lc = 15 chips)', en: 'm = 4 (Lc = 15)' } },
          { value: '5', label: { fa: 'm = 5 (Lc = 31 chips)', en: 'm = 5 (Lc = 31)' } },
          { value: '6', label: { fa: 'm = 6 (Lc = 63 chips)', en: 'm = 6 (Lc = 63)' } },
        ],
        defaultValue: '4',
      },
      {
        type: 'range',
        key: 'jammerDb',
        label: { fa: 'نسبت توان تداخل‌گر به سیگنال (J/S)', en: 'Jammer-to-Signal Ratio (J/S)' },
        min: 0,
        max: 18,
        step: 1,
        unit: 'dB',
        defaultValue: 8,
      },
    ],
    presets: [
      {
        id: 'high-gp-jammer',
        title: { fa: 'غلبه بر تداخل‌گر ۱۲ دسی‌بلی با Lc=63', en: 'Defeat 12 dB Jammer with Lc=63' },
        description: { fa: 'بهره پردازش ۱۸ دسی‌بلی دنباله ۶۳ تایی سیگنال را از زیر جمینگ بیرون می‌کشد', en: '18 dB processing gain rescues signal buried under 12 dB jammer' },
        params: { pnDegree: '6', jammerDb: 12 },
        highlightNodeId: 'despread',
      },
    ],
  },
];
