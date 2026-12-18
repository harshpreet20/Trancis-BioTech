import {AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const Quality: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: '#0B1A18', fontFamily: 'Plus Jakarta Sans'}}>
      <Img
        name="Manufacturing hall"
        src={staticFile('manufacturing.jpg')}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          scale: interpolate(frame, [0, 120], [1.12, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(11,26,24,0.92) 0%, rgba(11,26,24,0.55) 55%, rgba(11,26,24,0.15) 100%)'}} />

      <Interactive.Div
        name="Headline"
        style={{
          position: 'absolute',
          left: 140,
          top: 160,
          color: '#E9E6DE',
          fontSize: 104,
          fontWeight: 600,
          letterSpacing: '-0.05em',
          lineHeight: 1,
          opacity: interpolate(frame, [0, 24], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        From molecule
        <br />
        to <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400, color: '#F6B27A'}}>medicine cabinet</span>.
      </Interactive.Div>

      <Interactive.Div
        name="Step source"
        style={{
          position: 'absolute',
          left: 140,
          top: 520,
          display: 'flex',
          alignItems: 'baseline',
          gap: 28,
          color: '#E9E6DE',
          fontSize: 64,
          fontWeight: 600,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [16, 36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          translate: interpolate(frame, [16, 40], ['-60px 0px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <span style={{fontFamily: 'JetBrains Mono', fontSize: 22, color: '#F08A3C', fontWeight: 400}}>01</span>Source
      </Interactive.Div>
      <Interactive.Div
        name="Step make"
        style={{
          position: 'absolute',
          left: 140,
          top: 620,
          display: 'flex',
          alignItems: 'baseline',
          gap: 28,
          color: '#E9E6DE',
          fontSize: 64,
          fontWeight: 600,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [30, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          translate: interpolate(frame, [30, 54], ['-60px 0px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <span style={{fontFamily: 'JetBrains Mono', fontSize: 22, color: '#F08A3C', fontWeight: 400}}>02</span>Make
      </Interactive.Div>
      <Interactive.Div
        name="Step test"
        style={{
          position: 'absolute',
          left: 140,
          top: 720,
          display: 'flex',
          alignItems: 'baseline',
          gap: 28,
          color: '#E9E6DE',
          fontSize: 64,
          fontWeight: 600,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [44, 64], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          translate: interpolate(frame, [44, 68], ['-60px 0px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <span style={{fontFamily: 'JetBrains Mono', fontSize: 22, color: '#F08A3C', fontWeight: 400}}>03</span>Test
      </Interactive.Div>
      <Interactive.Div
        name="Step deliver"
        style={{
          position: 'absolute',
          left: 140,
          top: 820,
          display: 'flex',
          alignItems: 'baseline',
          gap: 28,
          color: '#E9E6DE',
          fontSize: 64,
          fontWeight: 600,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [58, 78], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          translate: interpolate(frame, [58, 82], ['-60px 0px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <span style={{fontFamily: 'JetBrains Mono', fontSize: 22, color: '#F08A3C', fontWeight: 400}}>04</span>Deliver
      </Interactive.Div>
    </AbsoluteFill>
  );
};
