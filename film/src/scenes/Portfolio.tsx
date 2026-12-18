import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';

export const Portfolio: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: '#F3F1EC', fontFamily: 'Plus Jakarta Sans'}}>
      <Interactive.Div
        name="Headline"
        style={{
          position: 'absolute',
          right: 140,
          top: 110,
          textAlign: 'right',
          color: '#0C1615',
          fontSize: 96,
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
        Eight therapy areas.
        <br />
        <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400}}>One</span> standard of care.
      </Interactive.Div>

      <Interactive.Div
        name="Card track"
        style={{
          position: 'absolute',
          left: 140,
          top: 400,
          display: 'flex',
          gap: 32,
          translate: interpolate(frame, [0, 120], ['200px 0px', '-1500px 0px'], {
            easing: Easing.bezier(0.45, 0, 0.2, 1),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <Interactive.Div name="Dermatology card" style={{width: 460, height: 560, padding: 48, borderRadius: 44, backgroundColor: '#FBFAF7', color: '#0C1615', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', boxShadow: '0 0 0 8px rgba(12,22,21,0.035)'}}>
          <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.04em'}}>Dermatology</div>
          <div style={{fontSize: 26, marginTop: 16, color: '#3A4644'}}>Psoriasis, acne, atopic dermatitis</div>
        </Interactive.Div>
        <Interactive.Div name="Oncology card" style={{width: 460, height: 560, padding: 48, borderRadius: 44, background: 'linear-gradient(160deg, #142C27, #0D1D1A)', color: '#E9E6DE', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', translate: '0px 40px'}}>
          <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.04em'}}>Oncology</div>
          <div style={{fontSize: 26, marginTop: 16, color: 'rgba(233,230,222,0.7)'}}>Complex injectables, targeted orals</div>
        </Interactive.Div>
        <Interactive.Div name="Cardiometabolic card" style={{width: 460, height: 560, padding: 48, borderRadius: 44, backgroundColor: '#FBFAF7', color: '#0C1615', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', boxShadow: '0 0 0 8px rgba(12,22,21,0.035)'}}>
          <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.04em'}}>Cardiometabolic</div>
          <div style={{fontSize: 26, marginTop: 16, color: '#3A4644'}}>Hypertension, diabetes, lipids</div>
        </Interactive.Div>
        <Interactive.Div name="Neuroscience card" style={{width: 460, height: 560, padding: 48, borderRadius: 44, background: 'linear-gradient(150deg, #F6A463, #F08A3C)', color: '#0C1615', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', translate: '0px 40px'}}>
          <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.04em'}}>Neuroscience</div>
          <div style={{fontSize: 26, marginTop: 16, color: 'rgba(12,22,21,0.75)'}}>Epilepsy, psychiatry, movement disorders</div>
        </Interactive.Div>
        <Interactive.Div name="Biosimilars card" style={{width: 460, height: 560, padding: 48, borderRadius: 44, backgroundColor: '#FBFAF7', color: '#0C1615', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', boxShadow: '0 0 0 8px rgba(12,22,21,0.035)'}}>
          <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.04em'}}>Biosimilars</div>
          <div style={{fontSize: 26, marginTop: 16, color: '#3A4644'}}>Monoclonal antibodies, insulins</div>
        </Interactive.Div>
        <Interactive.Div name="Respiratory card" style={{width: 460, height: 560, padding: 48, borderRadius: 44, background: 'linear-gradient(160deg, #142C27, #0D1D1A)', color: '#E9E6DE', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', translate: '0px 40px'}}>
          <div style={{fontSize: 50, fontWeight: 600, letterSpacing: '-0.04em'}}>Respiratory</div>
          <div style={{fontSize: 26, marginTop: 16, color: 'rgba(233,230,222,0.7)'}}>Asthma, COPD</div>
        </Interactive.Div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
