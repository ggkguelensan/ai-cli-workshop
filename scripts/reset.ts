/**
 * `pnpm run reset` — стереть состояние ТЕКУЩЕЙ презентации и начать с пустого
 * проекта (под навыки create-presentation и т.д.).
 *
 * Стирает: sections/*, assets/*, build/, planning/ и очищает рецепты DECKS.
 * Оставляет: scripts/, themes/, .claude/skills/, конфиги — тулчейн и стиль.
 * Пример-дека (llms) — это и есть «состояние текущей презентации», поэтому
 * reset её удаляет; восстановить можно из git. Флаги: --yes (без подтверждения),
 * --dry-run (показать, ничего не трогая).
 */
import { argv, chalk, echo, fs, path, question } from 'zx';
import { DIRS, ROOT } from './deck.config.ts';

const dryRun = Boolean(argv['dry-run']);
const assumeYes = Boolean(argv.yes ?? argv.y);

const ASSETS = path.join(ROOT, 'assets');
const PLANNING = path.join(ROOT, 'planning');
const CONFIG = path.join(ROOT, 'scripts', 'deck.config.ts');

/** Очистить каталог, сохранив сам каталог (с .gitkeep). */
function emptyDir(dir: string): void {
  if (dryRun) return;
  fs.mkdirSync(dir, { recursive: true });
  for (const entry of fs.readdirSync(dir)) {
    if (entry === '.gitkeep') continue;
    fs.rmSync(path.join(dir, entry), { recursive: true, force: true });
  }
  fs.writeFileSync(path.join(dir, '.gitkeep'), '');
}

function removeDir(dir: string): void {
  if (dryRun) return;
  fs.rmSync(dir, { recursive: true, force: true });
}

/** Перезаписать блок DECKS между маркерами на пустой. */
function clearDecks(): void {
  if (dryRun) return;
  const src = fs.readFileSync(CONFIG, 'utf8');
  const empty = [
    '// reset:decks:start — блок между маркерами перезаписывает `pnpm run reset`',
    'export const DECKS: Record<string, readonly string[]> = {',
    '  // пусто — соберите новую деку навыком create-presentation',
    '};',
    '// reset:decks:end',
  ].join('\n');
  const next = src.replace(/\/\/ reset:decks:start[\s\S]*?\/\/ reset:decks:end/, empty);
  if (next === src) {
    echo(chalk.red('Не нашёл маркеры reset:decks в scripts/deck.config.ts — DECKS не очищены.'));
    return;
  }
  fs.writeFileSync(CONFIG, next);
}

echo(chalk.yellow.bold('pnpm run reset') + chalk.yellow(' — стереть состояние текущей презентации:'));
echo('  • sections/*   • assets/*   • build/   • planning/   • DECKS (рецепты)');
echo(chalk.gray('  Тулчейн (scripts/), тема (themes/) и навыки (.claude/) останутся.'));
echo(chalk.gray('  Восстановить пример можно из git.'));

if (dryRun) {
  echo(chalk.cyan('\n--dry-run: ничего не удалено.'));
  process.exit(0);
}
if (!assumeYes) {
  const answer = await question('\nСтереть? напишите "yes": ');
  if (answer.trim().toLowerCase() !== 'yes') {
    echo('Отменено.');
    process.exit(0);
  }
}

emptyDir(DIRS.sections);
emptyDir(ASSETS);
removeDir(DIRS.build);
removeDir(PLANNING);
clearDecks();

echo(chalk.green('\n✓ Чисто.') + ' Дальше: запустите навык ' + chalk.bold('create-presentation') + ' — он соберёт новую презентацию с нуля.');
