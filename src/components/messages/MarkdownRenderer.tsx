import React from 'react';
import { CheckSquare, Square } from 'lucide-react';
import { parseMarkdown } from '@/utils';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
  conversationId?: string;
  compact?: boolean;
}

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key++} className="italic">
          {renderInline(token.slice(1, -1))}
        </em>
      );
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      parts.push(
        <del key={key++} className="line-through opacity-75">
          {token.slice(2, -2)}
        </del>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#EFF8FD] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[0.87em] font-mono text-[#0369A1] dark:text-[#91E0FC]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={key++}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0284C7] dark:text-[#91E0FC] underline decoration-[#91E0FC]/60 underline-offset-2 hover:decoration-[#0284C7]"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function MarkdownRenderer({
  content,
  conversationId,
  compact = false,
}: MarkdownRendererProps) {
  const blocks = parseMarkdown(content);
  const textSize = compact ? 'text-[13.5px]' : 'text-[14.5px]';

  return (
    <div className={`space-y-3 text-[#111827] dark:text-[#E2E8F0] leading-[1.7] ${textSize}`}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            const sizes = {
              1: 'text-xl font-semibold mt-4 mb-2',
              2: 'text-lg font-semibold mt-3.5 mb-1.5',
              3: 'text-[15.5px] font-semibold mt-3 mb-1',
              4: 'text-sm font-semibold mt-2.5 mb-1',
            };
            const Tag = `h${block.level}` as 'h1' | 'h2' | 'h3' | 'h4';
            return (
              <Tag
                key={index}
                className={`${sizes[block.level]} tracking-tight text-[#111827] dark:text-[#F8FAFC]`}
              >
                {renderInline(block.text)}
              </Tag>
            );
          }

          case 'paragraph':
            return (
              <p key={index} className="leading-[1.72]">
                {renderInline(block.text)}
              </p>
            );

          case 'code':
            return (
              <CodeBlock
                key={index}
                code={block.code}
                language={block.language}
                conversationId={conversationId}
              />
            );

          case 'blockquote':
            return (
              <blockquote
                key={index}
                className="my-2.5 pl-4 pr-3 py-2.5 rounded-r-xl border-l-[3px] border-[#91E0FC] bg-[#EFF8FD]/80 dark:bg-[#16222D]/80 text-[#111827]/90 dark:text-[#CBD5E1] text-[13.5px]"
              >
                {renderInline(block.text)}
              </blockquote>
            );

          case 'ul':
            return (
              <ul key={index} className="space-y-1.5 pl-1">
                {block.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    {typeof item.checked === 'boolean' ? (
                      item.checked ? (
                        <CheckSquare className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC] mt-1 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#64748B] mt-1 shrink-0" />
                      )
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#91E0FC] border border-[#0284C7]/40 mt-[10px] shrink-0" />
                    )}
                    <span className="flex-1">{renderInline(item.text)}</span>
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={index} className="space-y-1.5 pl-1">
                {block.items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-md bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 text-[11px] font-semibold text-[#111827] dark:text-[#91E0FC] mt-0.5 shrink-0">
                      {idx + 1}
                    </span>
                    <span className="flex-1">{renderInline(item.text)}</span>
                  </li>
                ))}
              </ol>
            );

          case 'table':
            return (
              <div
                key={index}
                className="my-3 overflow-x-auto thin-scrollbar rounded-2xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/80 dark:bg-[#111A22]"
              >
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-[#EFF8FD] dark:bg-[#16222D] border-b border-[#DCEBF2] dark:border-[#1F2F3E]">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          style={{ textAlign: block.alignments[hIdx] ?? 'left' }}
                          className="px-3.5 py-2.5 font-semibold text-[#111827] dark:text-[#F1F5F9] whitespace-nowrap"
                        >
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCEBF2]/70 dark:divide-[#1F2F3E]">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="hover:bg-[#F8FCFF] dark:hover:bg-[#16222D]/60 transition-colors"
                      >
                        {block.headers.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            style={{ textAlign: block.alignments[cIdx] ?? 'left' }}
                            className="px-3.5 py-2.5 text-[#111827]/90 dark:text-[#CBD5E1]"
                          >
                            {renderInline(row[cIdx] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'hr':
            return (
              <hr
                key={index}
                className="my-4 border-t border-[#DCEBF2] dark:border-[#1F2F3E]"
              />
            );
        }
      })}
    </div>
  );
}
