export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'type'
  | 'string'
  | 'comment'
  | 'number'
  | 'property'
  | 'punctuation';

export interface CodeToken {
  kind: TokenKind;
  value: string;
}

const KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'const',
  'let',
  'var',
  'function',
  'return',
  'async',
  'await',
  'if',
  'else',
  'for',
  'while',
  'switch',
  'case',
  'default',
  'break',
  'try',
  'catch',
  'throw',
  'new',
  'class',
  'interface',
  'type',
  'extends',
  'implements',
  'public',
  'private',
  'protected',
  'sealed',
  'static',
  'readonly',
  'using',
  'namespace',
  'record',
  'def',
  'in',
  'of',
  'as',
  'is',
  'true',
  'false',
  'null',
  'undefined',
  'void',
  'select',
  'where',
  'from',
]);

const TYPES = new Set([
  'string',
  'number',
  'boolean',
  'Promise',
  'Record',
  'Task',
  'JsonElement',
  'HTMLElement',
  'File',
  'Blob',
  'Date',
  'Map',
  'Set',
  'Array',
  'object',
  'unknown',
  'never',
  'int',
  'long',
  'bool',
]);

const TOKEN_REGEX =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$|--.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|[{}()[\].,:;?+-/*=<>!&|]+)/gm;

export function tokenizeCodeLine(line: string, language: string): CodeToken[] {
  if (!line) return [{ kind: 'plain', value: '' }];

  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'plain', value: line.slice(lastIndex, match.index) });
    }

    const value = match[0];
    let kind: TokenKind = 'plain';

    if (
      value.startsWith('//') ||
      value.startsWith('/*') ||
      (language === 'python' && value.startsWith('#')) ||
      (language === 'bash' && value.startsWith('#')) ||
      (language === 'sql' && value.startsWith('--'))
    ) {
      kind = 'comment';
    } else if (
      value.startsWith('"') ||
      value.startsWith("'") ||
      value.startsWith('`')
    ) {
      kind = language === 'json' && line.slice(match.index + value.length).trimStart().startsWith(':')
        ? 'property'
        : 'string';
    } else if (/^\d/.test(value)) {
      kind = 'number';
    } else if (KEYWORDS.has(value) || KEYWORDS.has(value.toLowerCase())) {
      kind = 'keyword';
    } else if (TYPES.has(value) || /^[A-Z][A-Za-z0-9]+$/.test(value)) {
      kind = 'type';
    } else if (/^[{}()[\].,:;?+\-/*=<>!&|]+$/.test(value)) {
      kind = 'punctuation';
    }

    tokens.push({ kind, value });
    lastIndex = match.index + value.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ kind: 'plain', value: line.slice(lastIndex) });
  }

  return tokens;
}
