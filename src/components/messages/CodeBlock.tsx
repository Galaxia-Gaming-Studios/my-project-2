import { useState } from 'react';
import { Check, Copy, PanelRightOpen, Terminal } from 'lucide-react';
import { useChat, usePlatform, useToast } from '@/context';
import { tokenizeCodeLine, type TokenKind } from '@/utils';

interface CodeBlockProps {
  code: string;
  language?: string;
  conversationId?: string;
  showLineNumbers?: boolean;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  plain: 'text-[#1E293B] dark:text-[#E2E8F0]',
  keyword: 'text-[#0284C7] dark:text-[#91E0FC] font-medium',
  type: 'text-[#0F766E] dark:text-[#7DD3FC]',
  string: 'text-[#047857] dark:text-[#6EE7B7]',
  comment: 'text-[#64748B] dark:text-[#64748B] italic',
  number: 'text-[#B45309] dark:text-[#FCD34D]',
  property: 'text-[#0369A1] dark:text-[#B4EAFD]',
  punctuation: 'text-[#64748B] dark:text-[#94A3B8]',
};

export function CodeBlock({
  code,
  language = 'text',
  conversationId,
  showLineNumbers = true,
}: CodeBlockProps) {
  const { copyText } = usePlatform();
  const { openAdHocArtifact } = useChat();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const lines = code.split('\n');

  const handleCopy = async () => {
    const ok = await copyText(code);
    if (ok) {
      setCopied(true);
      toast.success('Código copiado al portapapeles');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleOpenArtifact = () => {
    openAdHocArtifact({
      title: `Snippet (${language || 'código'})`,
      type: language === 'html' ? 'html' : language === 'json' ? 'json' : 'code',
      language: language || 'text',
      content: code,
      conversationId,
    });
  };

  return (
    <div className="my-3 rounded-2xl overflow-hidden border border-[#DCEBF2] dark:border-[#1F2F3E] bg-[#F8FCFF] dark:bg-[#0D151D] shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#EFF8FD]/90 dark:bg-[#14202B] border-b border-[#DCEBF2] dark:border-[#1F2F3E]">
        <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <Terminal className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#91E0FC]" />
          <span className="font-mono font-medium uppercase tracking-wide text-[11px] text-[#111827] dark:text-[#F1F5F9]">
            {language || 'text'}
          </span>
          <span className="text-[11px] opacity-70">• {lines.length} líneas</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleOpenArtifact}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-white/80 dark:hover:bg-[#1C2A37] transition-colors cursor-pointer"
            title="Abrir en panel de artefactos"
          >
            <PanelRightOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Artefacto</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-[#111827] dark:text-[#F1F5F9] bg-white/85 dark:bg-[#182532] border border-[#DCEBF2] dark:border-[#1F2F3E] hover:bg-[#B4EAFD]/45 dark:hover:bg-[#91E0FC]/20 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8]" />
                <span>Copiar código</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code body */}
      <div className="overflow-x-auto thin-scrollbar p-3.5 text-[12.5px] leading-[1.6] font-mono">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const tokens = tokenizeCodeLine(line, language);
              return (
                <tr key={idx} className="hover:bg-[#91E0FC]/8 dark:hover:bg-[#91E0FC]/5">
                  {showLineNumbers && (
                    <td className="select-none pr-4 text-right text-[11px] text-[#64748B]/60 w-8 align-top">
                      {idx + 1}
                    </td>
                  )}
                  <td className="whitespace-pre align-top">
                    {tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                        {tok.value}
                      </span>
                    ))}
                    {line === '' ? '\u200B' : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
