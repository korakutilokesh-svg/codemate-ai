import React, { useState } from 'react';
import { Check, Code2, Copy, Download, Image as ImageIcon, Play } from 'lucide-react';
import type { EditorLanguage } from '../types';

interface MarkdownRendererProps {
  content: string;
  onOpenInEditor?: (code: string, language: EditorLanguage) => void;
}

function normalizeEditorLanguage(lang: string): EditorLanguage {
  const lower = lang.toLowerCase().trim();
  if (lower === 'py' || lower === 'python') return 'python';
  if (lower === 'js' || lower === 'javascript' || lower === 'ts' || lower === 'typescript') {
    return 'javascript';
  }
  if (lower === 'c++' || lower === 'cpp') return 'cpp';
  if (lower === 'c') return 'c';
  if (lower === 'java') return 'java';
  if (lower === 'html' || lower === 'xml') return 'html';
  if (lower === 'css') return 'css';
  return 'python';
}

function CodeBlock({
  language,
  code,
  onOpenInEditor,
}: {
  language: string;
  code: string;
  onOpenInEditor?: (code: string, language: EditorLanguage) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 bg-slate-900/90 text-xs text-slate-400">
        <span className="font-mono">{language || 'code'}</span>
        <div className="flex items-center gap-2">
          {onOpenInEditor && (
            <button
              type="button"
              onClick={() => onOpenInEditor(code, normalizeEditorLanguage(language))}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-indigo-300 hover:text-white hover:bg-indigo-600/30 transition-colors whitespace-nowrap"
            >
              <Play className="w-3 h-3" />
              Open in Editor
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs leading-relaxed font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function GeneratedPictureBlock({ svg }: { svg: string }) {
  const [showSource, setShowSource] = useState(false);
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  const handleDownloadSvg = () => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codemate-pic-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 500;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `codemate-pic-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.src = svgDataUrl;
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
          Generated Picture
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-600/20 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            PNG
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            SVG
          </button>
          <button
            type="button"
            onClick={() => setShowSource((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Code2 className="w-3 h-3" />
            {showSource ? 'Hide SVG' : 'View SVG'}
          </button>
        </div>
      </div>
      <div className="p-2 bg-slate-100/60 dark:bg-slate-950 flex justify-center">
        <img
          src={svgDataUrl}
          alt="Generated illustration"
          className="w-full max-w-full h-auto rounded-lg"
        />
      </div>
      {showSource && (
        <pre className="p-3.5 overflow-x-auto text-xs leading-relaxed font-mono bg-slate-950 text-slate-200 border-t border-slate-800">
          <code>{svg}</code>
        </pre>
      )}
    </div>
  );
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-mono text-[0.85em]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function MarkdownRenderer({ content, onOpenInEditor }: MarkdownRendererProps) {
  const segments: Array<{ type: 'text' | 'code'; lang?: string; body: string }> = [];
  const fenceRegex = /```([a-zA-Z0-9+#_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', body: content.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'code', lang: match[1] || 'text', body: match[2].replace(/\n$/, '') });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({ type: 'text', body: content.slice(lastIndex) });
  }

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
      {segments.map((seg, idx) => {
        if (seg.type === 'code') {
          if (seg.lang === 'svg-picture') {
            return <GeneratedPictureBlock key={idx} svg={seg.body} />;
          }
          return (
            <CodeBlock
              key={idx}
              language={seg.lang || 'text'}
              code={seg.body}
              onOpenInEditor={onOpenInEditor}
            />
          );
        }

        const lines = seg.body.split('\n');
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} className="text-sm font-semibold text-slate-900 dark:text-white pt-1">
                    {renderInlineFormatting(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lineIdx} className="text-base font-semibold text-slate-900 dark:text-white pt-1">
                    {renderInlineFormatting(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-indigo-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>{renderInlineFormatting(trimmed.slice(2))}</span>
                  </div>
                );
              }
              if (/^\d+\.\s/.test(trimmed)) {
                const numMatch = trimmed.match(/^(\d+\.)\s(.*)$/);
                if (numMatch) {
                  return (
                    <div key={lineIdx} className="flex items-start gap-2 pl-1">
                      <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0">
                        {numMatch[1]}
                      </span>
                      <span>{renderInlineFormatting(numMatch[2])}</span>
                    </div>
                  );
                }
              }

              return <p key={lineIdx}>{renderInlineFormatting(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}
