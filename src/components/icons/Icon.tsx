import type { CSSProperties } from 'react';
import { ICONS, type IconName } from './iconData';

export type { IconName };

type IconProps = {
  name: IconName;
  /** Rendered size in px (24 px grid). */
  size?: number;
  /** Stroke width in screen pixels (DS: 1.75 px). */
  strokeWidth?: number;
  /** Stroke color. Defaults to currentColor. */
  color?: string;
  /** Colored shape: DA default, a custom color, or 'none' for outline only. */
  fill?: string | 'none';
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const subPaths = (d: string) => d.split(/(?=M)/);

export function Icon({
  name,
  size = 24,
  strokeWidth = 1.75,
  color = 'currentColor',
  fill,
  label,
  className,
  style,
}: IconProps) {
  const [defaultFill, stroke, fillSpec] = ICONS[name] as [string, string, (number | string)[]?];
  const fillColor = fill ?? defaultFill;
  const showFill = fillColor && fillColor !== 'none' && fillSpec?.length;
  const parts = showFill ? subPaths(stroke) : [];
  const fillD = showFill
    ? fillSpec!.map((f) => (typeof f === 'number' ? parts[f] : f)).join('')
    : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ flexShrink: 0, ...style }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {showFill ? <path d={fillD} fill={fillColor} /> : null}
      <path
        d={stroke}
        stroke={color}
        strokeWidth={(strokeWidth * 24) / size}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
