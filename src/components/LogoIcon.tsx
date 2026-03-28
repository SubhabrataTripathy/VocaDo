// src/components/LogoIcon.tsx
// Checkmark transitioning into a digital soundwave — the VocaDo logo

import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { Colors } from '../theme';

interface LogoIconProps {
  size?: number;
  bgColor?: string;
  checkColor?: string;
  waveColor?: string;
}

const LogoIcon: React.FC<LogoIconProps> = ({
  size = 36,
  bgColor = 'rgba(255,255,255,0.12)',
  checkColor = Colors.yellow[500],
  waveColor = Colors.orange[500],
}) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    {/* Background rounded rect */}
    <Rect width="36" height="36" rx="10" fill={bgColor} />
    {/* Checkmark */}
    <Path
      d="M9 18L14 23L22 12"
      stroke={checkColor}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Soundwave bars emanating from the checkmark endpoint */}
    <Path
      d="M24 14.5V21.5"
      stroke={waveColor}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.9"
    />
    <Path
      d="M27 12V24"
      stroke={waveColor}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.6"
    />
    <Path
      d="M30 15V21"
      stroke={waveColor}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.35"
    />
  </Svg>
);

export default LogoIcon;
