import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * 2-Second Hook Banner (frames 0-60): immediately grabs attention with
 * an anomalous biology alert and fast spring-in lock-on.
 */
const HookAlertBanner: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const opacity = interpolate(frame, [0, 8, 52, 65], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = interpolate(frame, [0, 14], [1.14, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const pulseDot = 0.55 + 0.45 * Math.sin((frame / fps) * Math.PI * 6);

  return (
    <div
      style={{
        position: 'absolute',
        top: 100,
        left: 88,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'left top',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '14px 26px',
        backgroundColor: 'rgba(225, 29, 72, 0.18)',
        border: '2px solid rgba(244, 63, 94, 0.85)',
        borderRadius: 8,
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          width: 14,
          height: 14,
          borderRadius: '50%',
          backgroundColor: '#fb7185',
          opacity: pulseDot,
          boxShadow: '0 0 14px #f43f5e',
        }}
      />
      <span
        style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: '0.14em',
          color: '#ffe4e6',
        }}
      >
        ANOMALY // BIOLOGICAL RULE VIOLATION
      </span>
    </div>
  );
};

/**
 * 2.5D targeting reticle & cutaway ring around the 3D specimen.
 */
const SpecimenReticle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const rotation = interpolate(frame, [0, 15 * fps], [0, 90], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const shiftX = interpolate(frame, [9 * fps, 15 * fps], [0, 145], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const opacity = interpolate(frame, [6, 24], [0, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
        transform: `translateX(${shiftX}px)`,
      }}
    >
      <svg width={680} height={680} viewBox="0 0 680 680">
        <g transform={`rotate(${rotation} 340 340)`}>
          <circle
            cx={340}
            cy={340}
            r={275}
            fill="none"
            stroke="rgba(56, 189, 248, 0.32)"
            strokeWidth={2}
            strokeDasharray="18 14"
          />
          <circle
            cx={340}
            cy={340}
            r={305}
            fill="none"
            stroke="rgba(244, 63, 94, 0.28)"
            strokeWidth={1.5}
            strokeDasharray="6 22"
          />
        </g>
        {/* Corner bracket ticks */}
        <path
          d="M 110 155 L 110 110 L 155 110 M 525 110 L 570 110 L 570 155 M 110 525 L 110 570 L 155 570 M 525 570 L 570 570 L 570 525"
          fill="none"
          stroke="rgba(34, 211, 238, 0.55)"
          strokeWidth={3}
        />
      </svg>
    </div>
  );
};

type CalloutProps = {
  readonly label: string;
  readonly metric: string;
  readonly startSec: number;
  readonly endSec: number;
  readonly top: number;
  readonly right: number;
  readonly accentColor: string;
};

/**
 * 2.5D cutaway callout badge with animated leader line.
 */
const CutawayCallout: React.FC<CalloutProps> = ({
  label,
  metric,
  startSec,
  endSec,
  top,
  right,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const start = startSec * fps;
  const end = endSec * fps;

  const progress = interpolate(frame, [start, start + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const fadeOut = interpolate(frame, [end - 12, end], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const opacity = Math.min(progress, fadeOut);
  const translateX = interpolate(progress, [0, 1], [32, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        right,
        opacity,
        transform: `translateX(${translateX}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
      }}
    >
      <svg width={130} height={36} viewBox="0 0 130 36">
        <circle cx={8} cy={18} r={5} fill={accentColor} />
        <polyline
          points="13,18 52,18 70,8 128,8"
          fill="none"
          stroke={accentColor}
          strokeWidth={2.5}
        />
      </svg>
      <div
        style={{
          padding: '14px 22px',
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
          borderLeft: `4px solid ${accentColor}`,
          borderRadius: 6,
          backdropFilter: 'blur(8px)',
          minWidth: 320,
        }}
      >
        <div
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 20,
            letterSpacing: '0.1em',
            color: accentColor,
            fontWeight: 700,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: 30,
            fontWeight: 700,
            color: '#f8fafc',
            marginTop: 4,
          }}
        >
          {metric}
        </div>
      </div>
    </div>
  );
};

/**
 * Escalating-stakes headline & subtitle (2s - 15s), keeping >=84px headline
 * and >=44px supporting copy inside safe margins.
 */
const HookTitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titleStart = 2 * fps;
  const subStart = 8.5 * fps;

  return (
    <div
      style={{
        position: 'absolute',
        left: 88,
        bottom: 132,
        maxWidth: 860,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
    >
      <Interactive.Div
        name="Scene 1 Headline"
        style={{
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: 84,
          lineHeight: 1.04,
          fontWeight: 800,
          color: '#f8fafc',
          letterSpacing: '-0.02em',
          textShadow: '0 8px 32px rgba(2, 6, 23, 0.85)',
          opacity: interpolate(frame, [titleStart, titleStart + 18], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(
            frame,
            [titleStart, titleStart + 20],
            ['0px 34px', '0px 0px'],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          ),
        }}
      >
        ANIMALS THAT BREAK BIOLOGY
      </Interactive.Div>

      <Interactive.Div
        name="Scene 1 Stakes Subtitle"
        style={{
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: 44,
          lineHeight: 1.25,
          fontWeight: 600,
          color: '#38bdf8',
          textShadow: '0 4px 20px rgba(2, 6, 23, 0.9)',
          opacity: interpolate(frame, [subStart, subStart + 18], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(
            frame,
            [subStart, subStart + 18],
            ['0px 20px', '0px 0px'],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            },
          ),
        }}
      >
        And shouldn&apos;t even exist.
      </Interactive.Div>
    </div>
  );
};

/**
 * Persistent scientific telemetry bar (scale bar + frame/time readout).
 */
const TelemetryFooter: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const seconds = (frame / fps).toFixed(1).padStart(4, '0');

  return (
    <div
      style={{
        position: 'absolute',
        left: 88,
        right: 88,
        bottom: 64,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 22,
        color: 'rgba(148, 163, 184, 0.9)',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div
          style={{
            width: 120,
            height: 4,
            backgroundColor: '#22d3ee',
            position: 'relative',
          }}
        />
        <span>SCALE: 100 µm // DEEP-SEA SPECIMEN</span>
      </div>
      <div>
        T+{seconds}s // 30 FPS // SCENE 01
      </div>
    </div>
  );
};

export const BioHudOverlay: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background:
          'radial-gradient(circle at 60% 50%, rgba(14, 165, 233, 0) 40%, rgba(2, 6, 23, 0.72) 100%)',
      }}
    >
      <SpecimenReticle />
      <HookAlertBanner />
      <CutawayCallout
        label="METABOLIC STATE"
        metric="Cellular Reversal"
        startSec={2.2}
        endSec={8.8}
        top={180}
        right={88}
        accentColor="#22d3ee"
      />
      <CutawayCallout
        label="SENESCENCE INDEX"
        metric="0.00% Aging"
        startSec={4.2}
        endSec={11.5}
        top={340}
        right={88}
        accentColor="#fb7185"
      />
      <CutawayCallout
        label="GENOME INTEGRITY"
        metric="Rule-Breaking DNA"
        startSec={6.5}
        endSec={14.5}
        top={500}
        right={88}
        accentColor="#c084fc"
      />
      <HookTitleCard />
      <TelemetryFooter />
    </AbsoluteFill>
  );
};
