import {AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const WhoWeAre: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: '#F3F1EC', fontFamily: 'Plus Jakarta Sans'}}>
      <Interactive.Div
        name="Chapter tag"
        style={{
          position: 'absolute',
          left: 140,
          top: 150,
          color: '#6C7674',
          fontFamily: 'JetBrains Mono',
          fontSize: 22,
          letterSpacing: '0.16em',
          opacity: interpolate(frame, [0, 20], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        01 | WHO WE ARE
      </Interactive.Div>

      <Interactive.Div
        name="Statement line 1"
        style={{
          position: 'absolute',
          left: 140,
          top: 260,
          color: '#0C1615',
          fontSize: 86,
          fontWeight: 500,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [6, 30], [0.12, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        We turn difficult chemistry
      </Interactive.Div>
      <Interactive.Div
        name="Statement line 2"
        style={{
          position: 'absolute',
          left: 140,
          top: 370,
          color: '#0C1615',
          fontSize: 86,
          fontWeight: 500,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [26, 50], [0.12, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        into dependable medicine,
      </Interactive.Div>
      <Interactive.Div
        name="Statement line 3"
        style={{
          position: 'absolute',
          left: 140,
          top: 480,
          color: '#0C1615',
          fontSize: 86,
          fontWeight: 500,
          letterSpacing: '-0.04em',
          opacity: interpolate(frame, [46, 70], [0.12, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        then make it <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400, color: '#F08A3C'}}>at scale</span>.
      </Interactive.Div>

      <Interactive.Div
        name="Photo card"
        style={{
          position: 'absolute',
          left: 1320,
          top: 560,
          width: 480,
          height: 400,
          padding: 8,
          borderRadius: 40,
          backgroundColor: 'rgba(12,22,21,0.04)',
          boxShadow: 'inset 0 0 0 1px rgba(12,22,21,0.06)',
          rotate: interpolate(frame, [30, 70], ['6deg', '-2deg'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [30, 70], ['0px 220px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          opacity: interpolate(frame, [30, 50], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <Img name="Lab photo" src={staticFile('hero-lab.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: 32}} />
      </Interactive.Div>
    </AbsoluteFill>
  );
};
