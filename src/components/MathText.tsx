import { BlockMath, InlineMath } from 'react-katex';
import { parseMathSegments } from '@/src/lib/math';

interface MathTextProps {
  readonly text: string;
  readonly className?: string;
}

export function MathText({ text, className }: MathTextProps) {
  const segments = parseMathSegments(text);

  return (
    <span className={className}>
      {segments.map((segment, index) => {
        if (segment.type === 'block') {
          return (
            <span
              key={index}
              className="block my-3 overflow-x-auto text-center"
            >
              <BlockMath math={segment.value} errorColor="#b91c1c" />
            </span>
          );
        }

        if (segment.type === 'inline') {
          return (
            <span key={index} className="whitespace-nowrap inline-block">
              <InlineMath math={segment.value} errorColor="#b91c1c" />
            </span>
          );
        }

        return <span key={index}>{segment.value}</span>;
      })}
    </span>
  );
}
