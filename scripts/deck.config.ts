/**
 * Конфигурация сборки презентаций.
 * Здесь только данные: пути, тема и «рецепты» дек. Реализация — в build.ts / deck.ts.
 */
import { fileURLToPath } from 'node:url';
import * as path from 'node:path';

/** Корень репозитория (этот файл лежит в scripts/, на уровень ниже). */
export const ROOT: string = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const DIRS = {
  sections: path.join(ROOT, 'sections'),
  build: path.join(ROOT, 'build'),
  themes: path.join(ROOT, 'themes'),
} as const;

/** Тема Marp, общая для всех дек. */
export const THEME: string = path.join(DIRS.themes, 'talk.css');

/** Разделитель слайдов, который вставляется между секциями при склейке. */
export const SLIDE_SEPARATOR = '\n\n---\n\n';

/**
 * Рецепты презентаций: имя деки → упорядоченный список секций (файлы `sections/<name>.md`).
 * Новая презентация = новый ключ из тех же (или новых) секций.
 */
// reset:decks:start — блок между маркерами перезаписывает `pnpm run reset`
export const DECKS: Record<string, readonly string[]> = {
  // пусто — соберите новую деку навыком create-presentation
};
// reset:decks:end

export type DeckName = keyof typeof DECKS;
