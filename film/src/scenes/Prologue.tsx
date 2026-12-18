import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';
import {Helix} from '../components/Helix';

export const Prologue: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 80% 10%, #1B3D36 0%, #0B1A18 55%)', fontFamily: 'Plus Jakarta Sans'}}>
      <Interactive.Div
        name="Helix"
        style={{
          position: 'absolute',
          left: 760,
          top: 40,
          rotate: '-24deg',
          opacity: interpolate(frame, [0, 30], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <Helix width={1300} height={900} pairs={44} />
      </Interactive.Div>

      <Interactive.Div
        name="Eyebrow"
        style={{
          position: 'absolute',
          left: 140,
          top: 290,
          padding: '12px 22px',
          borderRadius: 999,
          color: '#E9E6DE',
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: '0.2em',
          boxShadow: 'inset 0 0 0 1px rgba(233,230,222,0.14)',
          opacity: interpolate(frame, [6, 30], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [6, 30], ['0px 30px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        SPECIALTY &amp; GENERIC MEDICINES
      </Interactive.Div>

      <div style={{position: 'absolute', left: 130, top: 370, overflow: 'hidden', paddingBottom: 12}}>
        <Interactive.Div
          name="Title line 1"
          style={{
            color: '#E9E6DE',
            fontSize: 170,
            fontWeight: 600,
            letterSpacing: '-0.055em',
            lineHeight: 1,
            translate: interpolate(frame, [10, 44], ['0px 200px', '0px 0px'], {
              easing: Easing.spring({damping: 200}),
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          Science, scaled
        </Interactive.Div>
      </div>
      <div style={{position: 'absolute', left: 130, top: 550, overflow: 'hidden', paddingBottom: 30}}>
        <Interactive.Div
          name="Title line 2"
          style={{
            color: '#E9E6DE',
            fontSize: 170,
            fontWeight: 600,
            letterSpacing: '-0.055em',
            lineHeight: 1,
            translate: interpolate(frame, [16, 50], ['0px 220px', '0px 0px'], {
              easing: Easing.spring({damping: 200}),
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          for <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400, color: '#F6B27A'}}>every</span> patient.
        </Interactive.Div>
      </div>

      <Interactive.Div
        name="Lede"
        style={{
          position: 'absolute',
          left: 140,
          top: 790,
          width: 760,
          color: 'rgba(233,230,222,0.72)',
          fontSize: 32,
          lineHeight: 1.45,
          opacity: interpolate(frame, [34, 64], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [34, 64], ['0px 30px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        Specialty and generic medicines, made to one quality standard, in every market we serve.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
