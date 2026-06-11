/**
 * CLI-раннер сборки и рендера деки (исполнение — через zx).
 *
 *   zx scripts/deck.ts <build|preview|html|pdf> [дека=llms]
 *
 * build   — только склеить секции в build/<дека>.md
 * preview — собрать и открыть живой предпросмотр (marp -p)
 * html    — собрать и экспортировать build/<дека>.html
 * pdf     — собрать и экспортировать build/<дека>.pdf
 */
import { $, argv, chalk, echo } from 'zx';
import { build } from './build.ts';
import { THEME } from './deck.config.ts';

const COMMANDS = ['build', 'preview', 'html', 'pdf'] as const;
type Command = (typeof COMMANDS)[number];

const isCommand = (value: string): value is Command => (COMMANDS as readonly string[]).includes(value);

const [rawCmd = 'build', rawDeck = 'llms'] = argv._;

if (!isCommand(rawCmd)) {
  echo(chalk.red(`Неизвестная команда: ${rawCmd}`));
  echo(`Использование: zx scripts/deck.ts <${COMMANDS.join('|')}> [дека]`);
  process.exit(1);
}

const { outFile, parts } = build(rawDeck);
echo(chalk.green(`✓ build/${rawDeck}.md`) + chalk.gray(` ← ${parts.join(' + ')}`));

if (rawCmd === 'build') {
  process.exit(0);
}

const marp = (extra: string[]) =>
  $`npx marp ${outFile} --no-stdin --allow-local-files --theme-set ${THEME} ${extra}`;

const target = (ext: string): string => outFile.replace(/\.md$/, ext);

switch (rawCmd) {
  case 'preview':
    await marp(['--html', '-p']);
    break;
  case 'html':
    await marp(['--html', '-o', target('.html')]);
    echo(chalk.green(`✓ ${target('.html')}`));
    break;
  case 'pdf':
    await marp(['-o', target('.pdf')]);
    echo(chalk.green(`✓ ${target('.pdf')}`));
    break;
}
