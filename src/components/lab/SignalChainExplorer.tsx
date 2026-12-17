// src/components/lab/SignalChainExplorer.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { ChapterModule } from '../../curriculum/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { inspectSignalNode } from '../../core/signal-chain';
import { CanvasRenderer } from '../../rendering/canvas-renderer';
import { drawMultiCurveChart, LineSeriesSpec } from '../../rendering/lab-views-renderer';

interface SignalChainExplorerProps {
  chapter: ChapterModule;
  activeNodeId: string;
  onSelectNode: (nodeId: string) => void;
  params: Record<string, number | string | boolean>;
}

export const SignalChainExplorer: React.FC<SignalChainExplorerProps> = ({
  chapter,
  activeNodeId,
  onSelectNode,
  params,
}) => {
  const { t, isRtl } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeNode =
    chapter.signalChain.find((n) => n.id === activeNodeId) || chapter.signalChain[0];

  const probe = useMemo(
    () => inspectSignalNode(chapter.chapterNumber, activeNode.id, params),
    [chapter.chapterNumber, activeNode.id, params]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    if (probe.view !== 'waveform' && probe.view !== 'spectrum' && probe.view !== 'constellation') {
      return;
    }

    const rect = container.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = 168;

    if (probe.view === 'constellation' && probe.constellation) {
      const renderer = new CanvasRenderer(canvas);
      renderer.resize(w, h);
      renderer.drawConstellation(probe.constellation);
    } else if (probe.xValues && probe.yValues) {
      const series: LineSeriesSpec[] = [
        {
          label: probe.yLabel || 'Signal',
          x: probe.xValues,
          y: probe.yValues,
          color: 'oklch(72% 0.18 200)',
        },
      ];
      if (probe.yValuesSecondary && probe.yValuesSecondary.length > 0) {
        series.push({
          label: probe.view === 'spectrum' ? 'MSK / Secondary' : 'Secondary',
          x: probe.xValues,
          y: probe.yValuesSecondary,
          color: 'oklch(76% 0.16 70)',
          dashed: true,
        });
      }
      drawMultiCurveChart(canvas, w, h, series, {
        xLabel: probe.xLabel || 'x',
        yLabel: probe.yLabel || 'y',
        zeroLine: probe.view === 'waveform',
      });
    }
  }, [probe]);

  const roleBadge = (role: 'tx' | 'channel' | 'rx') => {
    if (role === 'tx') return t({ fa: 'فرستنده', en: 'TX' });
    if (role === 'channel') return t({ fa: 'کانال', en: 'CH' });
    return t({ fa: 'گیرنده', en: 'RX' });
  };

  return (
    <section className="chain-card" aria-label={t({ fa: 'بلوک‌دیاگرام زنجیره سیگنال', en: 'Signal Chain Explorer' })}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.05rem' }}>🔬</span>
          <strong style={{ fontSize: '0.95rem', color: 'var(--clr-heading)' }}>
            {t({
              fa: 'کاوشگر تعاملی زنجیره مخابراتی (روی هر بلوک کلیک کنید)',
              en: 'Interactive Signal Chain Probe (Click any block to inspect)',
            })}
          </strong>
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--clr-muted)' }}>
          Proakis Ch. {chapter.reference.chapter} ({chapter.reference.sections})
        </span>
      </div>

      {/* Interactive Block Chain */}
      <div className="chain-nodes-row">
        {chapter.signalChain.map((node, idx) => (
          <React.Fragment key={node.id}>
            <button
              type="button"
              onClick={() => onSelectNode(node.id)}
              className={`chain-node-btn role-${node.role} ${activeNode.id === node.id ? 'active' : ''}`}
            >
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: 'var(--clr-muted)',
                  textTransform: 'uppercase',
                }}
              >
                {roleBadge(node.role)}
              </span>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--clr-heading)' }}>
                {t(node.label)}
              </span>
            </button>
            {idx < chapter.signalChain.length - 1 && (
              <span className="chain-arrow" aria-hidden="true">
                {isRtl ? '←' : '→'}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Node Signal Probe Inspector */}
      <div className="probe-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--clr-accent)' }}>
              {t(probe.title)}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--clr-muted)' }}>
              {t(activeNode.description)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {probe.metrics.map((m, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.76rem',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  background: 'var(--clr-surface-2)',
                  border: '1px solid var(--clr-border)',
                  color: 'var(--clr-heading)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {t(m.label)}: {m.value}
              </span>
            ))}
          </div>
        </div>

        {probe.view === 'bits' && probe.bits && (
          <div dir="ltr" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', paddingTop: '4px' }}>
            {probe.bits.map((bit, i) => {
              const isHighlighted = probe.bitHighlightIndices?.includes(i);
              return (
                <span
                  key={i}
                  style={{
                    width: '28px',
                    height: '28px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    background: isHighlighted
                      ? 'oklch(28% 0.12 70)'
                      : bit === 1
                      ? 'oklch(26% 0.10 200)'
                      : 'var(--clr-surface-2)',
                    border: `1px solid ${isHighlighted ? 'var(--clr-warning)' : 'var(--clr-border)'}`,
                    color: 'var(--clr-heading)',
                  }}
                >
                  {bit}
                </span>
              );
            })}
          </div>
        )}

        {probe.view === 'matrix' && probe.matrixHeaders && probe.matrixRows && (
          <div dir="ltr" style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <thead>
                <tr>
                  {probe.matrixHeaders.map((h, i) => (
                    <th
                      key={i}
                      style={{
                        textAlign: 'left',
                        padding: '6px 8px',
                        borderBottom: '1px solid var(--clr-border)',
                        color: 'var(--clr-accent)',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {probe.matrixRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        style={{
                          padding: '5px 8px',
                          borderBottom: '1px solid oklch(20% 0.02 240)',
                          color: 'var(--clr-body)',
                        }}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(probe.view === 'waveform' || probe.view === 'spectrum' || probe.view === 'constellation') && (
          <div ref={containerRef} style={{ width: '100%', height: '168px' }}>
            <canvas
              ref={canvasRef}
              style={{ width: '100%', height: '100%', display: 'block', borderRadius: '6px' }}
            />
          </div>
        )}
      </div>
    </section>
  );
};
