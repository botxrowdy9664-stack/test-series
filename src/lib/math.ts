export type MathSegmentType = 'text' | 'inline' | 'block';

export interface MathSegment {
  readonly type: MathSegmentType;
  readonly value: string;
}

const MATH_TOKEN_REGEX = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

export function parseMathSegments(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(MATH_TOKEN_REGEX)) {
    const index = match.index ?? 0;
    const token = match[0];

    if (index > lastIndex) {
      segments.push({
        type: 'text',
        value: input.slice(lastIndex, index),
      });
    }

    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        type: 'block',
        value: token.slice(2, -2).trim(),
      });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({
        type: 'inline',
        value: token.slice(1, -1).trim(),
      });
    }

    lastIndex = index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      value: input.slice(lastIndex),
    });
  }

  return segments;
}
