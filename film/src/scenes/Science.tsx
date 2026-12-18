import {AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const Science: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: '#0B1A18', fontFamily: 'Plus Jakarta Sans'}}>
      <Interactive.Div
        name="Headline"
        style={{
          position: 'absolute',
          left: 140,
          top: 150,
          color: '#E9E6DE',
          fontSize: 120,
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
        Hard to make
        <br />
        is the <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400, color: '#F6B27A'}}>point</span>.
      </Interactive.Div>

      <div style={{position: 'absolute', left: 140, top: 520, width: 860, display: 'flex', flexDirection: 'column', gap: 26}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, color: '#8FB8AE', fontSize: 26}}>
          <span style={{width: 180}}>Discovery</span>
          <div style={{flex: 1, height: 14, borderRadius: 999, backgroundColor: 'rgba(233,230,222,0.06)'}}>
            <Interactive.Div name="Bar discovery" style={{height: 14, borderRadius: 999, background: 'linear-gradient(90deg, #1D4D45, #8FB8AE)', transformOrigin: '0% 50%', scale: interpolate(frame, [20, 60], ['0 1', '1 1'], {easing: Easing.spring({damping: 200}), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, color: '#8FB8AE', fontSize: 26}}>
          <span style={{width: 180}}>Pre-clinical</span>
          <div style={{flex: 1, height: 14, borderRadius: 999, backgroundColor: 'rgba(233,230,222,0.06)'}}>
            <Interactive.Div name="Bar pre-clinical" style={{height: 14, borderRadius: 999, background: 'linear-gradient(90deg, #1D4D45, #8FB8AE)', transformOrigin: '0% 50%', scale: interpolate(frame, [24, 64], ['0 1', '0.71 1'], {easing: Easing.spring({damping: 200}), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, color: '#8FB8AE', fontSize: 26}}>
          <span style={{width: 180}}>Phase I</span>
          <div style={{flex: 1, height: 14, borderRadius: 999, backgroundColor: 'rgba(233,230,222,0.06)'}}>
            <Interactive.Div name="Bar phase I" style={{height: 14, borderRadius: 999, background: 'linear-gradient(90deg, #1D4D45, #8FB8AE)', transformOrigin: '0% 50%', scale: interpolate(frame, [28, 68], ['0 1', '0.41 1'], {easing: Easing.spring({damping: 200}), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, color: '#8FB8AE', fontSize: 26}}>
          <span style={{width: 180}}>Phase II</span>
          <div style={{flex: 1, height: 14, borderRadius: 999, backgroundColor: 'rgba(233,230,222,0.06)'}}>
            <Interactive.Div name="Bar phase II" style={{height: 14, borderRadius: 999, background: 'linear-gradient(90deg, #1D4D45, #8FB8AE)', transformOrigin: '0% 50%', scale: interpolate(frame, [32, 72], ['0 1', '0.26 1'], {easing: Easing.spring({damping: 200}), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, color: '#8FB8AE', fontSize: 26}}>
          <span style={{width: 180}}>Phase III</span>
          <div style={{flex: 1, height: 14, borderRadius: 999, backgroundColor: 'rgba(233,230,222,0.06)'}}>
            <Interactive.Div name="Bar phase III" style={{height: 14, borderRadius: 999, background: 'linear-gradient(90deg, #1D4D45, #8FB8AE)', transformOrigin: '0% 50%', scale: interpolate(frame, [36, 76], ['0 1', '0.18 1'], {easing: Easing.spring({damping: 200}), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, color: '#8FB8AE', fontSize: 26}}>
          <span style={{width: 180}}>Filed</span>
          <div style={{flex: 1, height: 14, borderRadius: 999, backgroundColor: 'rgba(233,230,222,0.06)'}}>
            <Interactive.Div name="Bar filed" style={{height: 14, borderRadius: 999, background: 'linear-gradient(90deg, #C2622A, #F08A3C)', transformOrigin: '0% 50%', scale: interpolate(frame, [40, 80], ['0 1', '0.12 1'], {easing: Easing.spring({damping: 200}), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
          </div>
        </div>
      </div>

      <Interactive.Div
        name="Lab image frame"
        style={{
          position: 'absolute',
          left: 1180,
          top: 110,
          width: 600,
          height: 860,
          padding: 10,
          borderRadius: 48,
          overflow: 'hidden',
          backgroundColor: 'rgba(233,230,222,0.05)',
          boxShadow: 'inset 0 0 0 1px rgba(233,230,222,0.1)',
          rotate: '2deg',
          translate: interpolate(frame, [6, 46], ['0px 260px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: 38, overflow: 'hidden'}}>
          <Img
            name="Pipette photo"
            src={staticFile('rd.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              scale: interpolate(frame, [0, 120], [1.18, 1.02], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          />
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
