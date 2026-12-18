import {useCurrentFrame} from 'remotion';

// Generative DNA helix. Decorative and procedurally driven, so it is a plain
// SVG rather than Interactive markup; position it from the parent instead.
export const Helix: React.FC<{width: number; height: number; pairs: number}> = ({width, height, pairs}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const radius = height * 0.16;
  const nodes: {x: number; y: number; z: number; amber: boolean}[] = [];
  const rungs: {x1: number; y1: number; x2: number; y2: number; z: number}[] = [];

  for (let i = 0; i < pairs; i++) {
    const s = i / (pairs - 1);
    const cx = width * s;
    const cy = height / 2;
    const phase = i * 0.38 + t * 1.1;
    const off = Math.sin(phase) * radius;
    const z = Math.cos(phase);
    nodes.push({x: cx, y: cy + off, z, amber: true});
    nodes.push({x: cx, y: cy - off, z: -z, amber: false});
    rungs.push({x1: cx, y1: cy + off, x2: cx, y2: cy - off, z: Math.abs(z)});
  }
  nodes.sort((a, b) => a.z - b.z);
  const fade = (x: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, x / width)));

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {rungs.map((r, i) => (
        <line key={`r${i}`} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#8FB8AE" strokeOpacity={(0.08 + 0.12 * (1 - r.z)) * fade(r.x1)} strokeWidth={1.5} />
      ))}
      {nodes.map((n, i) => {
        const depth = (n.z + 1) / 2;
        return (
          <circle
            key={`n${i}`}
            cx={n.x}
            cy={n.y}
            r={2.5 + depth * 6}
            fill={n.amber ? '#F08A3C' : '#E9E6DE'}
            opacity={(0.2 + depth * 0.75) * fade(n.x)}
          />
        );
      })}
    </svg>
  );
};
