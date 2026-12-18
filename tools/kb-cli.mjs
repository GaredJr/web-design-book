#!/usr/bin/env node
import {
  auditCorpus,
  buildIndexes,
  getCraftEngine,
  getDocById,
  getVisualRefs,
  routeTask,
  searchCorpus,
  sliceDocument,
  validateCorpus,
} from './lib/kb-core.mjs';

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
  build-index                             Regenerate router/catalog.json and router/INDEX.md
  route [--task <t>] [--archetype <a>] [--stack <s1,s2>] [--budget micro|standard|deep] [--stage brief|build|review] [--json]
  read <id...> [--mode summary|principles|full]
  search <query> [--domain <d>] [--layer <l>] [--json]
  engine [name] [--json]                    List or output a generative craft engine from engines/
  refs [--mood <m>] [--archetype <a>] [--limit <n>] [--json]   List visual moodboard refs in .local/references/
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
    console.log(`Built router/catalog.json and router/INDEX.md (${catalog.doc_count} docs).`);
    process.exit(0);
  }

  if (command === 'route') {
    const result = routeTask({
      task: typeof flags.task === 'string' ? flags.task : positional.join(' '),
      archetype: typeof flags.archetype === 'string' ? flags.archetype : '',
      stack: typeof flags.stack === 'string' ? flags.stack : '',
      budget: typeof flags.budget === 'string' ? flags.budget : 'standard',
      stage: typeof flags.stage === 'string' ? flags.stage : '',
    });
    if (flags.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      const stageTag = result.stage ? `, stage:${result.stage}` : '';
      console.log(
        `Route (${result.budget}${stageTag}, cap ${result.budget_cap} tok, est ${result.total_tokens_est} tok):`
      );
      for (const d of result.docs) {
        console.log(`  - ${d.id} [${d.recommended_mode}, ~${d.tokens_est} tok] -> ${d.path} (${d.reason})`);
      }
      if (result.recommended_engines) {
        console.log(`  Engines: ${result.recommended_engines.join(', ')}`);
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
    const outputs = [];
    for (const id of ids) {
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
