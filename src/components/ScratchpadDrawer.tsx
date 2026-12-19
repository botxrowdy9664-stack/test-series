import { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2, X } from 'lucide-react';
import type { PointerEvent as ReactPointerEvent } from 'react';

interface ScratchpadLabels {
  readonly scratchpadTitle: string;
  readonly pen: string;
  readonly eraser: string;
  readonly clearCanvas: string;
  readonly closeScratchpad: string;
  readonly scratchpadHint: string;
}

interface ScratchpadDrawerProps {
  readonly open: boolean;
  readonly darkMode: boolean;
  readonly labels: ScratchpadLabels;
  readonly onClose: () => void;
}

export function ScratchpadDrawer({
  open,
  darkMode,
  labels,
  onClose,
}: ScratchpadDrawerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState<string>('#1d4ed8');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !open) {
      return;
    }
    if (canvas.width === 0 || canvas.height === 0) {
      canvas.width = 440;
      canvas.height = 240;
    }
  }, [open]);

  const getCoords = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ): { x: number; y: number } => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    lastPointRef.current = getCoords(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPointRef.current) {
      return;
    }
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }
    const next = getCoords(event);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 18;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle =
        penColor === 'auto' ? (darkMode ? '#f8fafc' : '#0f172a') : penColor;
      ctx.lineWidth = 2.5;
    }
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    ctx.restore();
    lastPointRef.current = next;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const swatches = [
    { id: 'auto', css: darkMode ? '#f8fafc' : '#0f172a', label: 'Ink' },
    { id: '#1d4ed8', css: '#1d4ed8', label: 'Blue' },
    { id: '#dc2626', css: '#dc2626', label: 'Red' },
  ];

  return (
    <aside
      aria-label={labels.scratchpadTitle}
      hidden={!open}
      className={`fixed right-3 bottom-3 z-40 w-[calc(100vw-1.5rem)] max-w-[440px] rounded-md border shadow-xl overflow-hidden flex flex-col ${
        darkMode
          ? 'bg-slate-900 border-slate-700 text-slate-100'
          : 'bg-white border-slate-300 text-slate-900'
      }`}
    >
      <div
        className={`px-3.5 py-2.5 flex items-center justify-between gap-2 border-b ${
          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-bold">
          <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{labels.scratchpadTitle}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.closeScratchpad}
          className={`p-1 rounded-sm transition-colors ${
            darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-slate-200 text-slate-600'
          }`}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div
        className={`px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-b text-xs ${
          darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-slate-50'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTool('pen')}
            aria-pressed={tool === 'pen'}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border font-medium min-h-[30px] ${
              tool === 'pen'
                ? 'bg-blue-700 text-white border-blue-700'
                : darkMode
                  ? 'bg-slate-800 text-slate-200 border-slate-700'
                  : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            <PenTool className="w-3 h-3" aria-hidden="true" />
            <span>{labels.pen}</span>
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            aria-pressed={tool === 'eraser'}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border font-medium min-h-[30px] ${
              tool === 'eraser'
                ? 'bg-blue-700 text-white border-blue-700'
                : darkMode
                  ? 'bg-slate-800 text-slate-200 border-slate-700'
                  : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            <Eraser className="w-3 h-3" aria-hidden="true" />
            <span>{labels.eraser}</span>
          </button>

          <div className="flex items-center gap-1 pl-1">
            {swatches.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                aria-label={swatch.label}
                aria-pressed={tool === 'pen' && penColor === swatch.id}
                onClick={() => {
                  setTool('pen');
                  setPenColor(swatch.id);
                }}
                className={`w-5 h-5 rounded-full border-2 ${
                  tool === 'pen' && penColor === swatch.id
                    ? 'border-blue-500 scale-110'
                    : 'border-slate-400/50'
                }`}
                style={{ backgroundColor: swatch.css }}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border font-medium min-h-[30px] ${
            darkMode
              ? 'bg-slate-800 text-red-300 border-slate-700 hover:bg-slate-700'
              : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
          }`}
        >
          <Trash2 className="w-3 h-3" aria-hidden="true" />
          <span>{labels.clearCanvas}</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={440}
        height={240}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`w-full h-60 cursor-crosshair touch-none ${
          darkMode ? 'bg-slate-950' : 'bg-white'
        }`}
      />

      <p
        className={`px-3 py-1.5 text-[11px] border-t ${
          darkMode
            ? 'text-slate-400 border-slate-800 bg-slate-900'
            : 'text-slate-500 border-slate-200 bg-slate-50'
        }`}
      >
        {labels.scratchpadHint}
      </p>
    </aside>
  );
}
