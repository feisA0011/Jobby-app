import React from "react";
import Svg, { Defs, LinearGradient, Stop, Path } from "react-native-svg";

const superellipsePath = (width: number, height: number, n: number) => {
  const a = width / 2;
  const b = height / 2;
  const steps = 120;
  const points: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    const cos = Math.cos(t);
    const sin = Math.sin(t);
    const x = Math.sign(cos) * Math.pow(Math.abs(cos), 2 / n) * a + a;
    const y = Math.sign(sin) * Math.pow(Math.abs(sin), 2 / n) * b + b;
    points.push(`${x},${y}`);
  }

  return `M${points[0]} ${points.slice(1).map((point) => `L${point}`).join(" ")} Z`;
};

export type SuperellipseProps = {
  width: number;
  height: number;
  n?: number;
  gradient?: [string, string];
};

export const Superellipse: React.FC<SuperellipseProps> = ({
  width,
  height,
  n = 5,
  gradient = ["rgba(255,255,255,0.35)", "rgba(255,255,255,0.08)"]
}) => {
  const path = superellipsePath(width, height, n);
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="superellipse" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={gradient[0]} />
          <Stop offset="100%" stopColor={gradient[1]} />
        </LinearGradient>
      </Defs>
      <Path d={path} fill="url(#superellipse)" />
    </Svg>
  );
};
