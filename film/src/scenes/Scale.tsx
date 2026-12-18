import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';

// Figures are placeholders mirrored from the website; replace with audited numbers.
export const Scale: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: '#EBE8E0', fontFamily: 'Plus Jakarta Sans'}}>
      <Interactive.Div
        name="Headline"
        style={{
          position: 'absolute',
          left: 140,
          top: 130,
          color: '#0C1615',
          fontSize: 110,
          fontWeight: 600,
          letterSpacing: '-0.05em',
          lineHeight: 1,
          opacity: interpolate(frame, [0, 24], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [0, 24], ['0px 50px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        Built to <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400}}>supply</span>.
      </Interactive.Div>

      <Interactive.Div
        name="Markets card"
        style={{
          position: 'absolute',
          left: 140,
          top: 380,
          width: 780,
          height: 560,
          padding: 56,
          borderRadius: 48,
          backgroundColor: '#FBFAF7',
          boxShadow: '0 0 0 8px rgba(12,22,21,0.035), 0 40px 80px -40px rgba(12,22,21,0.2)',
          translate: interpolate(frame, [8, 40], ['0px 160px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          opacity: interpolate(frame, [8, 28], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div style={{fontFamily: 'JetBrains Mono', fontSize: 20, letterSpacing: '0.18em', color: '#6C7674'}}>MARKETS SERVED</div>
        <div style={{marginTop: 120, fontSize: 280, fontWeight: 600, letterSpacing: '-0.06em', lineHeight: 0.9, color: '#0C1615'}}>
          {Math.round(interpolate(frame, [14, 80], [0, 40], {easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))}
          <span style={{fontSize: 110, color: '#F08A3C', verticalAlign: 'top'}}>+</span>
        </div>
      </Interactive.Div>

      <Interactive.Div
        name="Molecules card"
        style={{
          position: 'absolute',
          left: 960,
          top: 380,
          width: 820,
          height: 260,
          padding: 48,
          borderRadius: 48,
          backgroundColor: '#FBFAF7',
          boxShadow: '0 0 0 8px rgba(12,22,21,0.035), 0 40px 80px -40px rgba(12,22,21,0.2)',
          translate: interpolate(frame, [16, 48], ['0px 160px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          opacity: interpolate(frame, [16, 36], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div style={{fontFamily: 'JetBrains Mono', fontSize: 20, letterSpacing: '0.18em', color: '#6C7674'}}>MOLECULES ON MARKET</div>
        <div style={{marginTop: 30, fontSize: 120, fontWeight: 600, letterSpacing: '-0.06em', lineHeight: 1, color: '#0C1615'}}>
          {Math.round(interpolate(frame, [20, 86], [0, 1200], {easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})).toLocaleString('en-US')}
          <span style={{fontSize: 60, color: '#F08A3C', verticalAlign: 'top'}}>+</span>
        </div>
      </Interactive.Div>

      <Interactive.Div
        name="R&D card"
        style={{
          position: 'absolute',
          left: 960,
          top: 680,
          width: 820,
          height: 260,
          padding: 48,
          borderRadius: 48,
          background: 'linear-gradient(150deg, #F6A463, #F08A3C)',
          boxShadow: '0 0 0 8px rgba(240,138,60,0.12), 0 40px 80px -40px rgba(240,138,60,0.5)',
          translate: interpolate(frame, [24, 56], ['0px 160px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          opacity: interpolate(frame, [24, 44], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div style={{fontFamily: 'JetBrains Mono', fontSize: 20, letterSpacing: '0.18em', color: 'rgba(12,22,21,0.6)'}}>REVENUE REINVESTED IN R&amp;D</div>
        <div style={{marginTop: 30, fontSize: 120, fontWeight: 600, letterSpacing: '-0.06em', lineHeight: 1, color: '#0C1615'}}>
          {interpolate(frame, [28, 90], [0, 8.4], {easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}).toFixed(1)}
          <span style={{fontSize: 60, verticalAlign: 'top'}}>%</span>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
