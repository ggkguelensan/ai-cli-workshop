/**
 * Реализация сборки: склейка секций в один Markdown-файл деки.
 * Чистая логика без побочного шелла — её зовёт CLI-раннер deck.ts.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { DECKS, DIRS, SLIDE_SEPARATOR } from './deck.config.ts';

/** Срезает frontmatter секции — в собранной деке он берётся только из `_head`. */
const stripFrontmatter = (md: string): string => md.replace(/^---\n[\s\S]*?\n---\n/, '');

export interface BuildResult {
  deck: string;
  parts: readonly string[];
  outFile: string;
}

/** Собирает деку `deck` из её секций в `build/<deck>.md` и возвращает результат. */
export function build(deck: string): BuildResult {
  const parts = DECKS[deck];
  if (!parts) {
    throw new Error(`Неизвестная дека "${deck}". Доступны: ${Object.keys(DECKS).join(', ')}`);
  }

  const markdown = parts
    .map((name, i) => {
      const md = fs.readFileSync(path.join(DIRS.sections, `${name}.md`), 'utf8');
      return (i === 0 ? md : stripFrontmatter(md)).trim();
    })
    .join(SLIDE_SEPARATOR);

  fs.mkdirSync(DIRS.build, { recursive: true });
  const outFile = path.join(DIRS.build, `${deck}.md`);
  fs.writeFileSync(outFile, markdown + '\n');

  return { deck, parts, outFile };
}
