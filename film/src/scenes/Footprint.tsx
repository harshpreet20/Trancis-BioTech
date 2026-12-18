import {AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame} from 'remotion';
import {Globe} from '../components/Globe';

export const Footprint: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{backgroundColor: '#10241F', fontFamily: 'Plus Jakarta Sans'}}>
      <Interactive.Div
        name="Globe"
        style={{
          position: 'absolute',
          left: 920,
          top: 60,
          scale: interpolate(frame, [0, 40], [0.85, 1], {
            easing: Easing.spring({damping: 200}),
            output: 'perceptual-scale',
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          opacity: interpolate(frame, [0, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        <Globe size={960} />
      </Interactive.Div>

      <Interactive.Div
        name="Headline"
        style={{
          position: 'absolute',
          left: 140,
          top: 300,
          color: '#E9E6DE',
          fontSize: 120,
          fontWeight: 600,
          letterSpacing: '-0.05em',
          lineHeight: 1,
          opacity: interpolate(frame, [6, 30], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          translate: interpolate(frame, [6, 30], ['0px 50px', '0px 0px'], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        Local presence.
        <br />
        <span style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontWeight: 400, color: '#F6B27A'}}>Global</span> reach.
      </Interactive.Div>

      <Interactive.Div
        name="Supporting line"
        style={{
          position: 'absolute',
          left: 140,
          top: 600,
          width: 680,
          color: 'rgba(233,230,222,0.72)',
          fontSize: 30,
          lineHeight: 1.45,
          opacity: interpolate(frame, [24, 50], [0, 1], {
            easing: Easing.spring({damping: 200}),
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        Manufacturing on four continents. Commercial teams in every major region.
      </Interactive.Div>
    </AbsoluteFill>
  );
};
