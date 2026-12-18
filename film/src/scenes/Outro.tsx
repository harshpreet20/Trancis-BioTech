import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';

export const Outro: React.FC<{url: string}> = ({url}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{background: 'radial-gradient(90% 70% at 50% 40%, #1B3D36 0%, #0B1A18 70%)', fontFamily: 'Plus Jakarta Sans', alignItems: 'center', justifyContent: 'center'}}>
      <Interactive.Svg
        name="Brand mark"
        viewBox="0 0 64 64"
        fill="none"
        style={{
          width: 180,
          height: 180,
          scale: interpolate(frame, [0, 30], [0.7, 1], {
            easing: Easing.spring({damping: 200}),
            output: 'perceptual-scale',
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <Interactive.Path
          name="Mark strand amber"
          d="M14 10c24 10 12 34 36 44"
          stroke="#F08A3C"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={80}
          style={{
            strokeDashoffset: interpolate(frame, [0, 36], [80, 0], {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />
        <Interactive.Path
          name="Mark strand bone"
          d="M50 10C26 20 38 44 14 54"
          stroke="#E9E6DE"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeDasharray={80}
          style={{
            strokeDashoffset: interpolate(frame, [6, 42], [80, 0], {
              easing: Easing.bezier(0.16, 1, 0.3, 1),
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />
        <Interactive.Path
          name="Mark rungs"
          d="M22 20h20M20 32h24M22 44h20"
          stroke="#8FB8AE"
          strokeWidth={2}
          strokeLinecap="round"
          style={{
            opacity: interpolate(frame, [20, 44], [0, 0.6], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        />
      </Interactive.Svg>

      <Interactive.Div
        name="Wordmark"
        style={{
          marginTop: 40,
          color: '#E9E6DE',
          fontSize: 120,
          fontWeight: 600,
          letterSpacing: '-0.05em',
          opacity: interpolate(frame, [20, 44], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [20, 44], ['0px 40px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        Trancis <span style={{fontWeight: 400, opacity: 0.55}}>BioTech</span>
      </Interactive.Div>

      <Interactive.Div
        name="Tagline"
        style={{
          marginTop: 18,
          color: '#F6B27A',
          fontFamily: 'Instrument Serif',
          fontStyle: 'italic',
          fontSize: 54,
          opacity: interpolate(frame, [36, 60], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        Science, scaled for every patient.
      </Interactive.Div>

      <Interactive.Div
        name="URL"
        style={{
          position: 'absolute',
          bottom: 90,
          color: '#8FB8AE',
          fontFamily: 'JetBrains Mono',
          fontSize: 24,
          letterSpacing: '0.2em',
          opacity: interpolate(frame, [50, 70], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {url.toUpperCase()}
      </Interactive.Div>
    </AbsoluteFill>
  );
};
