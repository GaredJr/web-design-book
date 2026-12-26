#!/usr/bin/env node
import fs from 'node:fs';
import {
  auditCorpus,
  buildIndexes,
  getChecklist,
  getCraftEngine,
  getDocById,
  getVisualRefs,
  loadCompactCache,
  routeTask,
  searchCorpus,
  sliceDocument,
  validateCorpus,
} from './lib/kb-core.mjs';
import {
  forgeBackground,
  forgeBriefBlueprint,
  forgeCatalog,
  forgeConveyorStage,
  forgeFooter,
  forgeFoundationBundle,
  forgeIconKit,
  forgeIsometricStage,
  forgeLayoutRhythm,
  forgeMonumentWordmark,
  forgeMosaicSurface,
  forgePalette,
  forgePixelSprite,
  forgeStyle,
  forgeTypeScale,
  listForges,
} from './design-forge.mjs';
import { lintBuildDir } from './lint-slop.mjs';

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function printHelp() {
  console.log(`Usage: node tools/kb-cli.mjs <command> [options]

Commands:
  validate [--fix-tokens]                 Validate frontmatter, links, token budgets, media hygiene
  build-index                             Regenerate router/catalog.json, INDEX.md, and compact-cache.json
  route [--task <t>] [--archetype <a>] [--stack <s1,s2>] [--mode lite|standard|deep|audit] [--budget micro|standard|deep] [--stage brief|build|review] [--compact] [--json]
  read <id...> [--mode compact|summary|principles|full]
  search <query> [--domain <d>] [--layer <l>] [--json]
  engine [name] [--json]                    List or output a generative craft engine from engines/
  checklist [--phase brief|build|review] [--archetype <a>] [--json]   Return milestone checklist
  refs [--mood <m>] [--archetype <a>] [--limit <n>] [--json]   List visual moodboard refs in .local/references/
  forge <studio|blueprint|palette|type-scale|layout|foundation|catalog|background|style|footer|iso-stage|conveyor-stage|icons|sprite|monument|mosaic|list> [flags] [--out <file>] [--json]   Generate zero-dep assets
  lint --dir <path> [--json]                Run zero-token static anti-slop linter (63 rules, <70ms)
  audit [--stale-days <n>] [--json]        Audit corpus health, staleness, and reference promotions`);
}

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  const { positional, flags } = parseArgs(rest);

  if (command === 'validate') {
    const result = validateCorpus({ fixTokens: Boolean(flags['fix-tokens']) });
    console.log(`Validated ${result.docCount} documents.`);
    if (result.warnings.length > 0) {
      console.log(`\nWarnings (${result.warnings.length}):`);
      for (const w of result.warnings) console.log(`  - ${w}`);
    }
    if (result.errors.length > 0) {
      console.error(`\nErrors (${result.errors.length}):`);
      for (const e of result.errors) console.error(`  - ${e}`);
      process.exit(1);
    }
    console.log('0 errors, 0 broken links.');
    process.exit(0);
  }

  if (command === 'build-index') {
    const catalog = buildIndexes();
    console.log(`Built router/catalog.json, router/INDEX.md, and router/compact-cache.json (${catalog.doc_count} docs).`);
    process.exit(0);
  }

  if (command === 'route') {
    const result = routeTask({
      task: typeof flags.task === 'string' ? flags.task : positional.join(' '),
      archetype: typeof flags.archetype === 'string' ? flags.archetype : '',
      stack: typeof flags.stack === 'string' ? flags.stack : '',
      budget: typeof flags.budget === 'string' ? flags.budget : '',
      stage: typeof flags.stage === 'string' ? flags.stage : '',
      compact: Boolean(flags.compact),
      mode: typeof flags.mode === 'string' ? flags.mode : '',
    });
    if (flags.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      const modeTag = result.mode ? `, mode:${result.mode}` : '';
      const stageTag = result.stage ? `, stage:${result.stage}` : '';
      const compactTag = result.compact ? ', compact' : '';
      console.log(
        `Route (${result.budget}${modeTag}${stageTag}${compactTag}, cap ${result.budget_cap} tok, est ${result.total_tokens_est} tok):`
      );
      for (const d of result.docs) {
        console.log(`  - ${d.id} [${d.recommended_mode}, ~${d.tokens_est} tok] -> ${d.path} (${d.reason})`);
      }
      if (result.recommended_engines && result.recommended_engines.length > 0) {
        console.log(`  Engines: ${result.recommended_engines.join(', ')}`);
      }
      if (Array.isArray(result.critiqueQuestions) && result.critiqueQuestions.length > 0) {
        console.log('  Critique Questions:');
        for (const q of result.critiqueQuestions) console.log(`    - ${q}`);
      }
      if (result.next_step) {
        console.log(`  Next: ${result.next_step}`);
      }
    }
    process.exit(0);
  }

  if (command === 'read') {
    const ids = positional;
    if (ids.length === 0) {
      console.error('Error: provide one or more document IDs to read.');
      process.exit(1);
    }
    const mode = typeof flags.mode === 'string' ? flags.mode : 'full';
    const compactCache = mode === 'compact' ? loadCompactCache() : null;
    const outputs = [];
    for (const id of ids) {
      if (mode === 'compact' && compactCache?.docs?.[id]) {
        outputs.push(compactCache.docs[id]);
        continue;
      }
      const doc = getDocById(id);
      if (!doc) {
        console.error(`Error: document id "${id}" not found.`);
        process.exit(1);
      }
      outputs.push(sliceDocument(doc, mode));
    }
    console.log(outputs.join('\n---\n\n'));
    process.exit(0);
  }

  if (command === 'search') {
    const query = positional.join(' ') || (typeof flags.query === 'string' ? flags.query : '');
    const results = searchCorpus({
      query,
      domain: typeof flags.domain === 'string' ? flags.domain : '',
      layer: typeof flags.layer === 'string' ? flags.layer : '',
    });
    if (flags.json) {
      console.log(JSON.stringify(results, null, 2));
    } else {
      console.log(`Found ${results.length} matches:`);
      for (const r of results) {
        console.log(`  - ${r.id} (${r.domain}/${r.budget_tier}, ~${r.tokens_est} tok): ${r.title}`);
      }
    }
    process.exit(0);
  }

  if (command === 'engine') {
    const res = getCraftEngine(positional[0] || (typeof flags.name === 'string' ? flags.name : ''));
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
    } else if (res.engines) {
      console.log('Generative Craft Engines (engines/):');
      for (const e of res.engines) {
        console.log(`  - ${e.name} (${e.lines} lines, ~${e.tokens_est} tok): ${e.purpose}`);
      }
    } else {
      console.log(`// ${res.path} (${res.lines} lines, ~${res.tokens_est} tok)\n${res.code}`);
    }
    process.exit(0);
  }

  if (command === 'checklist') {
    const phase = typeof flags.phase === 'string' ? flags.phase : (positional[0] || 'review');
    const archetype = typeof flags.archetype === 'string' ? flags.archetype : '';
    const res = getChecklist({ phase, archetype });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`Checklist (${res.phase}, ${res.archetype}):`);
      for (const item of res.items) console.log(`  - ${item}`);
    }
    process.exit(0);
  }

  if (command === 'refs') {
    const res = getVisualRefs({
      mood: typeof flags.mood === 'string' ? flags.mood : '',
      archetype: typeof flags.archetype === 'string' ? flags.archetype : '',
      limit: typeof flags.limit === 'string' ? flags.limit : 3,
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
    } else if (!res.available) {
      console.log(res.note || 'No visual references found.');
    } else {
      console.log(`Visual References (${res.count}, source: ${res.source}):`);
      for (const r of res.refs) {
        console.log(`  - ${r.title}: ${r.absPath}`);
        if (r.craft_note) console.log(`    ${r.craft_note}`);
      }
    }
    process.exit(0);
  }

  if (command === 'forge') {
    const gen = (positional[0] || 'list').toLowerCase();
    let result;
    let fileText = '';
    if (gen === 'list') {
      result = { forges: listForges() };
      fileText = result.forges.map((f) => `  - ${f.name}: ${f.description} (${f.flags.join(' ')})`).join('\n');
    } else if (gen === 'blueprint') {
      const seed = typeof flags.seed === 'string' ? Number.parseInt(flags.seed, 10) : 1;
      result = forgeBriefBlueprint({
        archetype: typeof flags.archetype === 'string' ? flags.archetype : 'marketing',
        domain: typeof flags.domain === 'string' ? flags.domain : '',
        seed: Number.isFinite(seed) ? seed : 1,
      });
      fileText = JSON.stringify(result, null, 2);
    } else if (gen === 'palette') {
      const hue = typeof flags.hue === 'string' ? Number.parseFloat(flags.hue) : undefined;
      const dark = flags.light ? false : flags.dark ? true : undefined;
      result = forgePalette({
        id: typeof flags.id === 'string' ? flags.id : undefined,
        preset: typeof flags.preset === 'string' ? flags.preset : 'obsidian-lime',
        hue: Number.isFinite(hue) ? hue : undefined,
        dark,
        scheme: typeof flags.scheme === 'string' ? flags.scheme : 'minimal',
        harmony: typeof flags.harmony === 'string' ? flags.harmony : 'neutral-signal',
      });
      fileText = result.css;
    } else if (gen === 'type-scale') {
      result = forgeTypeScale({
        pairing: typeof flags.pairing === 'string' ? flags.pairing : 'neo-grotesque',
        density: typeof flags.density === 'string' ? flags.density : 'balanced',
      });
      fileText = result.css;
    } else if (gen === 'layout') {
      const maxWidth = typeof flags['max-width'] === 'string' ? Number.parseInt(flags['max-width'], 10) : undefined;
      const navHeight = typeof flags['nav-height'] === 'string' ? Number.parseInt(flags['nav-height'], 10) : undefined;
      result = forgeLayoutRhythm({
        maxWidth: Number.isFinite(maxWidth) ? maxWidth : undefined,
        navHeight: Number.isFinite(navHeight) ? navHeight : undefined,
        rhythm: typeof flags.rhythm === 'string' ? flags.rhythm : 'spacious',
      });
      fileText = result.css;
    } else if (gen === 'foundation') {
      const hue = typeof flags.hue === 'string' ? Number.parseFloat(flags.hue) : undefined;
      const dark = flags.light ? false : flags.dark ? true : undefined;
      const maxWidth = typeof flags['max-width'] === 'string' ? Number.parseInt(flags['max-width'], 10) : undefined;
      const navHeight = typeof flags['nav-height'] === 'string' ? Number.parseInt(flags['nav-height'], 10) : undefined;
      result = forgeFoundationBundle({
        preset: typeof flags.preset === 'string' ? flags.preset : 'obsidian-lime',
        hue: Number.isFinite(hue) ? hue : undefined,
        dark,
        scheme: typeof flags.scheme === 'string' ? flags.scheme : 'minimal',
        harmony: typeof flags.harmony === 'string' ? flags.harmony : 'neutral-signal',
        pairing: typeof flags.pairing === 'string' ? flags.pairing : 'neo-grotesque',
        density: typeof flags.density === 'string' ? flags.density : 'balanced',
        maxWidth: Number.isFinite(maxWidth) ? maxWidth : undefined,
        navHeight: Number.isFinite(navHeight) ? navHeight : undefined,
        rhythm: typeof flags.rhythm === 'string' ? flags.rhythm : 'spacious',
      });
      fileText = result.css;
    } else if (gen === 'iso-stage') {
      const layers = typeof flags.layers === 'string' ? flags.layers.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
      result = forgeIsometricStage({
        layers,
        accentHex: typeof flags.accent === 'string' ? flags.accent : undefined,
        theme: typeof flags.theme === 'string' ? flags.theme : 'dark',
      });
      fileText = result.svg;
    } else if (gen === 'conveyor-stage') {
      const stations = typeof flags.stations === 'string' ? flags.stations.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
      result = forgeConveyorStage({
        stations,
        accentHex: typeof flags.accent === 'string' ? flags.accent : undefined,
        theme: typeof flags.theme === 'string' ? flags.theme : 'dark',
      });
      fileText = result.svg;
    } else if (gen === 'icons') {
      const size = typeof flags.size === 'string' ? Number.parseFloat(flags.size) : undefined;
      const strokeWidth = typeof flags['stroke-width'] === 'string' ? Number.parseFloat(flags['stroke-width']) : undefined;
      result = forgeIconKit({
        size: Number.isFinite(size) ? size : undefined,
        strokeWidth: Number.isFinite(strokeWidth) ? strokeWidth : undefined,
      });
      fileText = Object.entries(result.icons).map(([k, v]) => `<!-- ${k} -->\n${v}`).join('\n');
    } else if (gen === 'sprite') {
      result = forgePixelSprite({
        role: typeof flags.role === 'string' ? flags.role : undefined,
        accentHex: typeof flags.accent === 'string' ? flags.accent : undefined,
      });
      fileText = result.svg;
    } else if (gen === 'monument') {
      const depth = typeof flags.depth === 'string' ? Number.parseInt(flags.depth, 10) : undefined;
      result = forgeMonumentWordmark({
        text: typeof flags.text === 'string' ? flags.text : undefined,
        style: typeof flags.style === 'string' ? flags.style : 'pixel',
        fill: typeof flags.fill === 'string' ? flags.fill : undefined,
        sideFill: typeof flags.side === 'string' ? flags.side : undefined,
        accentFill: typeof flags.accent === 'string' ? flags.accent : undefined,
        depth: Number.isFinite(depth) ? depth : undefined,
      });
      fileText = result.svg;
    } else if (gen === 'mosaic') {
      const seed = typeof flags.seed === 'string' ? Number.parseInt(flags.seed, 10) : undefined;
      result = forgeMosaicSurface({
        colorToken: typeof flags.color === 'string' ? flags.color : undefined,
        seed: Number.isFinite(seed) ? seed : undefined,
      });
      fileText = result.css;
    } else if (gen === 'catalog') {
      const limit = typeof flags.limit === 'string' ? Number.parseInt(flags.limit, 10) : 12;
      result = forgeCatalog({
        query: typeof flags.query === 'string' ? flags.query : '',
        type: typeof flags.type === 'string' ? flags.type : (typeof flags.kind === 'string' ? flags.kind : ''),
        category: typeof flags.category === 'string' ? flags.category : '',
        polarity: typeof flags.polarity === 'string' ? flags.polarity : '',
        limit: Number.isFinite(limit) ? limit : 12,
      });
      fileText = JSON.stringify(result, null, 2);
    } else if (gen === 'background') {
      result = forgeBackground({
        id: typeof flags.id === 'string' ? flags.id : undefined,
        animated: flags.animated === true ? true : flags.animated === 'false' ? false : flags.animated === 'true' ? true : undefined,
        pointer: flags.pointer === true ? true : flags.pointer === 'false' ? false : flags.pointer === 'true' ? true : undefined,
        query: typeof flags.query === 'string' ? flags.query : '',
      });
      fileText = result.css ? `${result.css}\n\n/* HTML */\n${result.html}\n\n/* JS */\n${result.js}` : JSON.stringify(result, null, 2);
    } else if (gen === 'style') {
      result = forgeStyle({
        id: typeof flags.id === 'string' ? flags.id : undefined,
        polarity: typeof flags.polarity === 'string' ? flags.polarity : '',
        query: typeof flags.query === 'string' ? flags.query : '',
      });
      fileText = result.css || JSON.stringify(result, null, 2);
    } else if (gen === 'footer') {
      result = forgeFooter({
        id: typeof flags.id === 'string' ? flags.id : undefined,
        query: typeof flags.query === 'string' ? flags.query : '',
      });
      fileText = result.css || JSON.stringify(result, null, 2);
    } else {
      console.error(`Unknown forge generator: ${gen}`);
      process.exit(1);
    }
    if (typeof flags.out === 'string') {
      fs.writeFileSync(flags.out, fileText, 'utf8');
    }
    if (flags.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(fileText);
    }
    process.exit(0);
  }

  if (command === 'lint') {
    const dir = typeof flags.dir === 'string' ? flags.dir : positional[0];
    if (!dir) {
      console.error('Error: provide --dir <path> to lint.');
      process.exit(1);
    }
    const report = lintBuildDir(dir);
    if (flags.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(
        `Lint ${report.ok ? 'PASS' : 'FAIL'} (${report.filesScanned} files, ${report.durationMs}ms): ${report.errorCount} errors, ${report.warningCount} warnings.`
      );
      for (const issue of report.issues) {
        console.log(`  [${issue.severity}] ${issue.rule} (${issue.file}${issue.line ? `:${issue.line}` : ''}): ${issue.message}`);
      }
    }
    process.exit(report.errorCount > 0 ? 1 : 0);
  }

  if (command === 'audit') {
    const staleDays = typeof flags['stale-days'] === 'string' ? Number.parseInt(flags['stale-days'], 10) : 180;
    const report = auditCorpus({ staleDays: Number.isFinite(staleDays) ? staleDays : 180 });
    if (flags.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`Corpus Audit (${report.doc_count} docs, stale > ${report.stale_days_threshold}d):`);
      console.log(`  Tokens: min ${report.tokens.min} | median ${report.tokens.median} | max ${report.tokens.max}`);
      console.log(`  Status: validated=${report.by_status.validated}, draft=${report.by_status.draft}, deprecated=${report.by_status.deprecated}`);
      console.log(`  Stale docs: ${report.stale_docs.length} | Unpromoted references: ${report.unpromoted_references.length}`);
    }
    process.exit(0);
  }

  console.error(`Unknown command: ${command}`);
  printHelp();
  process.exit(1);
}

main();
