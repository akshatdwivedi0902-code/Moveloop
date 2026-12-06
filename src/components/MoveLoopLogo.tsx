import React from 'react';

interface MoveLoopLogoProps {
  size?: number;
  dark?: boolean;
}

export const MoveLoopLogo: React.FC<MoveLoopLogoProps> = ({ size = 34, dark = false }) => {
  const primaryFill = dark ? '#D7F28D' : '#164B3E';
  const accentFill = dark ? '#DCE9DF' : '#D7F28D';
  const innerStroke = dark ? '#164B3E' : '#164B3E';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="11" fill={primaryFill} />
      {/* Upper circular reuse arrow */}
      <path
        d="M11.5 19.5C11.5 14.8056 15.3056 11 20 11C23.0124 11 25.659 12.5675 27.1684 14.9316"
        stroke={accentFill}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M28.2 11.4L28.1 15.6L23.9 15.5"
        stroke={accentFill}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower circular relocation arrow */}
      <path
        d="M28.5 20.5C28.5 25.1944 24.6944 29 20 29C16.9876 29 14.341 27.4325 12.8316 25.0684"
        stroke={dark ? '#164B3E' : '#FFFFFF'}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M11.8 28.6L11.9 24.4L16.1 24.5"
        stroke={dark ? '#164B3E' : '#FFFFFF'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center home/box relocation mark */}
      <path
        d="M17.2 19.8L20 17.5L22.8 19.8V22.8H17.2V19.8Z"
        fill={accentFill}
        stroke={innerStroke}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
};
