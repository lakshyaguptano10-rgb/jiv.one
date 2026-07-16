
import React from 'react';

type QouteProps = {
  lines: string[];
  quoteState: number;
  pClassName?: string;
};

export default function Qoute({ lines, quoteState, pClassName }: QouteProps) {
  return (
    <p className={pClassName}>
      {lines.map((line, i) => (
        <span
          key={i}
          className={`transition-opacity duration-500 ${quoteState > i ? 'opacity-100' : 'opacity-0'}`}
        >
          {line}{' '}
        </span>
      ))}
    </p>
  );
}
