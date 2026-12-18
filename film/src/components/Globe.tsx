import {useCurrentFrame} from 'remotion';

const rad = Math.PI / 180;
const vec = (lat: number, lon: number): [number, number, number] => [
  Math.cos(lat * rad) * Math.sin(lon * rad),
  Math.sin(lat * rad),
  Math.cos(lat * rad) * Math.cos(lon * rad),
];

const DOTS: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  const n = 1600;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    out.push([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r]);
  }
  return out;
})();

const ORIGIN = vec(17.4, 78.5);
const HUBS = [vec(40.2, -74.6), vec(52.4, 4.9), vec(25.2, 55.3), vec(-23.5, -46.6), vec(1.35, 103.8), vec(-26.2, 28.0)];

// Procedural dotted globe with supply arcs drawn out from the origin hub.
export const Globe: React.FC<{size: number}> = ({size}) => {
  const frame = useCurrentFrame();
  const rotY = -70 * rad + frame * 0.006;
  const tilt = -0.32;
  const c = size / 2;
  const R = size * 0.42;
  const project = (p: [number, number, number]) => {
    const x1 = p[0] * Math.cos(rotY) + p[2] * Math.sin(rotY);
    const z1 = -p[0] * Math.sin(rotY) + p[2] * Math.cos(rotY);
    const y2 = p[1] * Math.cos(tilt) - z1 * Math.sin(tilt);
    const z2 = p[1] * Math.sin(tilt) + z1 * Math.cos(tilt);
    return {x: c + x1 * R, y: c - y2 * R, z: z2};
  };
  const arc = (b: [number, number, number], progress: number) => {
    const dot = Math.min(1, Math.max(-1, ORIGIN[0] * b[0] + ORIGIN[1] * b[1] + ORIGIN[2] * b[2]));
    const om = Math.acos(dot);
    const steps = 40;
    const pts: string[] = [];
    for (let i = 0; i <= steps * progress; i++) {
      const s = i / steps;
      const k0 = Math.sin((1 - s) * om) / Math.sin(om);
      const k1 = Math.sin(s * om) / Math.sin(om);
      const lift = 1 + 0.2 * Math.sin(Math.PI * s);
      const p = project([(ORIGIN[0] * k0 + b[0] * k1) * lift, (ORIGIN[1] * k0 + b[1] * k1) * lift, (ORIGIN[2] * k0 + b[2] * k1) * lift]);
      const hidden = p.z < 0 && Math.hypot(p.x - c, p.y - c) < R;
      pts.push(`${hidden ? 'M' : i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={c} cy={c} r={R} fill="none" stroke="#8FB8AE" strokeOpacity={0.2} />
      {DOTS.map((d, i) => {
        const p = project(d);
        if (p.z < -0.05) return null;
        return <rect key={i} x={p.x - 1.2} y={p.y - 1.2} width={2.4} height={2.4} fill="#E9E6DE" opacity={0.08 + p.z * 0.5} />;
      })}
      {HUBS.map((h, i) => {
        const progress = Math.min(1, Math.max(0, (frame - 20 - i * 8) / 40));
        return <path key={`a${i}`} d={arc(h, progress)} fill="none" stroke="#F08A3C" strokeWidth={2} strokeOpacity={0.85} />;
      })}
      {[ORIGIN, ...HUBS].map((h, i) => {
        const p = project(h);
        if (p.z < 0) return null;
        const pulse = ((frame + i * 9) % 45) / 45;
        return (
          <g key={`h${i}`}>
            <circle cx={p.x} cy={p.y} r={8 + pulse * 22} fill="none" stroke="#F08A3C" strokeOpacity={(1 - pulse) * 0.6} />
            <circle cx={p.x} cy={p.y} r={i === 0 ? 8 : 5} fill={i === 0 ? '#F6B27A' : '#F08A3C'} />
          </g>
        );
      })}
    </svg>
  );
};
