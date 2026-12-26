#!/usr/bin/env node
import {
  getChecklist,
  getCraftEngine,
  getDocById,
  getVisualRefs,
  loadCompactCache,
  routeTask,
  searchCorpus,
  sliceDocument,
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

const SERVER_INFO = {
  name: 'frontend-design-kb',
  version: '1.5.0',
};

const TOOLS = [
  {
    name: 'kb_route',
    description:
      'Deterministically route a frontend design task to the minimal ordered set of KB documents within a context budget.',
    inputSchema: {
      type: 'object',
      properties: {
        task: {
          type: 'string',
          description: 'Short description of the task (e.g. "build hero scroll choreography", "design review").',
        },
        archetype: {
          type: 'string',
          description: 'Optional site archetype (portfolio, marketing, saas, dashboard, ecommerce, experimental, webgl).',
        },
        stack: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional technologies in use (e.g. ["native", "css", "react", "gsap", "r3f"]).',
        },
        budget: {
          type: 'string',
          enum: ['micro', 'standard', 'deep'],
          description: 'Context budget tier (default: standard).',
        },
        stage: {
          type: 'string',
          enum: ['brief', 'build', 'review'],
          description: 'Optional staged workflow phase (brief <=2600 tok, build <=4200 tok + engine hints, review <=2600 tok; tightened further with compact: true).',
        },
        compact: {
          type: 'boolean',
          description: 'When true, route with telegraphic compact slices (~160-240 tok/doc; deep <=2600, build <=1800, brief/review <=900, micro <=500).',
        },
        mode: {
          type: 'string',
          enum: ['lite', 'standard', 'deep'],
          description: 'Adaptive retrieval tier: lite (3-5k, prototypes/tweaks), standard (8-12k, full builds), deep (20-35k, flagship).',
        },
        bundle: {
          type: 'boolean',
          description: 'When true (recommended), returns routed compact docs + 3-direction blueprint + matched palette + primary craft engine in ONE single MCP turn instead of 4-5 round-trips.',
        },
        domain: {
          type: 'string',
          description: 'Optional product domain keywords for bundled blueprint divergence (e.g. "PC game marketplace").',
        },
        seed: {
          type: 'number',
          description: 'Optional deterministic seed for bundled blueprint/palette.',
        },
      },
      required: ['task'],
    },
  },
  {
    name: 'kb_read',
    description:
      'Read one or more KB documents by ID using progressive disclosure slices (compact, summary, principles, or full).',
    inputSchema: {
      type: 'object',
      properties: {
        ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Document IDs returned by kb_route or kb_search.',
        },
        mode: {
          type: 'string',
          enum: ['compact', 'summary', 'principles', 'full'],
          description: 'Disclosure depth: compact (~160-240 tok), summary (~90 tok), principles (~350-600 tok), or full.',
        },
      },
      required: ['ids'],
    },
  },
  {
    name: 'kb_search',
    description:
      'Search KB and workflow metadata, decision headers, and headings (excludes lab/ and eval/).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search keywords.',
        },
        domain: {
          type: 'string',
          description: 'Optional domain filter.',
        },
        layer: {
          type: 'string',
          description: 'Optional layer filter.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'kb_checklist',
    description:
      'Return the compact gate checklist for a workflow milestone (brief, build, or review).',
    inputSchema: {
      type: 'object',
      properties: {
        phase: {
          type: 'string',
          enum: ['brief', 'build', 'review'],
          description: 'Workflow milestone.',
        },
        archetype: {
          type: 'string',
          description: 'Optional archetype context.',
        },
      },
      required: ['phase'],
    },
  },
  {
    name: 'kb_engine',
    description:
      'List or retrieve parameterized zero-dependency craft engines (choreo-motion, canvas-viz-stage, live-dom-workbench, webgl-light-field, glsl-background-blitter, kinetic-scroll-stage, tactile-spring-controls) on demand. Match engine to domain.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Optional engine name (omit to list all engines with line/token cost).',
        },
      },
    },
  },
  {
    name: 'kb_visual_refs',
    description:
      'Return 2-3 local moodboard reference image paths (.local/references/) tagged by aesthetic mood and archetype for multimodal inspection in Brief stage.',
    inputSchema: {
      type: 'object',
      properties: {
        mood: {
          type: 'string',
          description: 'Optional aesthetic mood keywords (e.g. "dark-atmospheric", "swiss-grid", "tactile-hardware", "editorial-monumental").',
        },
        archetype: {
          type: 'string',
          description: 'Optional target archetype.',
        },
        limit: {
          type: 'number',
          description: 'Max images to return (default: 3).',
        },
      },
    },
  },
  {
    name: 'kb_forge',
    description:
      'Generate zero-dependency design artifacts (15 generators). Neutral utility forges: blueprint (0-token creative divergence plan), foundation, palette (prefer custom --hue + --scheme + safe --ink-dim, or curated --id from 37 palettes), type-scale, layout (includes --dock-clearance), icons (author unique brand marks per project). Creative catalog remixes: catalog (37 palettes, 22 styles, 22 backgrounds, 8 footers, 201 MIT shader effects, 4+1 SVG filters, 45 fonts), background (clean-room recipe + glsl-background-blitter snippet), style (tokens + SVG filter + font pairing + pitfalls), footer (editorial grid + contrast skeleton). Optional workshop-style generators (iso-stage, conveyor-stage, sprite, monument, mosaic): max 1 ONLY when a playful isometric/pixel aesthetic genuinely fits the brief.',
    inputSchema: {
      type: 'object',
      properties: {
        generator: {
          type: 'string',
          enum: ['list', 'blueprint', 'palette', 'type-scale', 'layout', 'foundation', 'catalog', 'background', 'style', 'footer', 'iso-stage', 'conveyor-stage', 'icons', 'sprite', 'monument', 'mosaic'],
          description: 'Forge generator to invoke.',
        },
        archetype: {
          type: 'string',
          description: 'Site archetype (for generator="blueprint").',
        },
        domain: {
          type: 'string',
          description: 'Product domain keywords e.g. "cli build tool", "audio synth", "architecture studio" (for generator="blueprint").',
        },
        scheme: {
          type: 'string',
          enum: ['minimal', 'editorial', 'darkroom', 'hardware', 'swiss'],
          description: 'Surface scheme tokens (for palette/foundation).',
        },
        preset: {
          type: 'string',
          enum: ['gallery-bone', 'chalk-klein', 'graphite-tungsten', 'monochrome-void', 'sage-mineral', 'obsidian-lime', 'cobalt-print', 'acid-graphite', 'emerald-paper', 'ultraviolet-noir', 'botanical-indigo', 'electric-red'],
          description: 'Palette preset (for palette/foundation; default gallery-bone).',
        },
        harmony: {
          type: 'string',
          enum: ['neutral-signal', 'monochrome', 'split-temperature', 'saturated-block'],
          description: 'Color harmony mode for custom hue palettes (default neutral-signal, 90/8/2 restraint).',
        },
        hue: {
          type: 'number',
          description: 'Optional custom base hue 0-360 (for palette/foundation).',
        },
        dark: {
          type: 'boolean',
          description: 'Dark or light polarity (for palette/foundation, default true).',
        },
        pairing: {
          type: 'string',
          enum: ['neo-grotesque', 'google-sans-clean', 'technical-precision', 'swiss-architectural', 'editorial-grotesque', 'humanist-editorial', 'geometric-studio', 'display-contrast'],
          description: 'Font pairing preset (for type-scale/foundation, default neo-grotesque).',
        },
        density: {
          type: 'string',
          enum: ['whisper', 'refined', 'balanced', 'editorial', 'compact'],
          description: 'Fluid type scale density (for type-scale/foundation; whisper/refined keep headings calm).',
        },
        maxWidth: {
          type: 'number',
          description: 'Canonical .container max-width in px (for layout/foundation).',
        },
        navHeight: {
          type: 'number',
          description: 'Sticky topbar height in px (for layout/foundation).',
        },
        rhythm: {
          type: 'string',
          enum: ['spacious', 'balanced', 'tight'],
          description: 'Vertical band cadence (for layout/foundation).',
        },
        layers: {
          type: 'array',
          items: { type: 'string' },
          description: 'Stack layer labels (for generator="iso-stage").',
        },
        stations: {
          type: 'array',
          items: { type: 'string' },
          description: 'Conveyor station labels (for generator="conveyor-stage").',
        },
        accentHex: {
          type: 'string',
          description: 'Accent hex color (for iso-stage/conveyor-stage/sprite).',
        },
        theme: {
          type: 'string',
          enum: ['dark', 'light'],
          description: 'Surface theme (for iso-stage/conveyor-stage).',
        },
        size: {
          type: 'number',
          description: 'Icon pixel size (for generator="icons", default 18).',
        },
        strokeWidth: {
          type: 'number',
          description: 'Icon stroke width (for generator="icons", default 1.6).',
        },
        role: {
          type: 'string',
          enum: ['inspector', 'mason', 'builder', 'surveyor'],
          description: 'Animated pixel craft sprite role (for generator="sprite").',
        },
        text: {
          type: 'string',
          description: 'Wordmark text A-Z, 0-9, space, hyphen (for generator="monument").',
        },
        style: {
          type: 'string',
          enum: ['pixel', 'architectural'],
          description: 'Monument extrusion style (default pixel).',
        },
        fill: {
          type: 'string',
          description: 'Front face fill hex (for generator="monument").',
        },
        sideFill: {
          type: 'string',
          description: 'Extrusion side fill hex (for generator="monument").',
        },
        accentFill: {
          type: 'string',
          description: 'Accent fill hex (for generator="monument").',
        },
        depth: {
          type: 'number',
          description: 'Extrusion depth layers (for generator="monument").',
        },
        colorToken: {
          type: 'string',
          description: 'Base hex or CSS var() color (for generator="mosaic").',
        },
        seed: {
          type: 'number',
          description: 'Deterministic pattern seed (for generator="mosaic" or "blueprint").',
        },
        id: {
          type: 'string',
          description: 'Curated catalog id (for palette, background, style, footer).',
        },
        query: {
          type: 'string',
          description: 'Search query (for catalog, background, style, footer).',
        },
        type: {
          type: 'string',
          description: 'Catalog collection filter: palettes, styles, backgrounds, footers, effects, svg-filters, or fonts (for generator="catalog").',
        },
        kind: {
          type: 'string',
          description: 'Alias for type (for generator="catalog").',
        },
        category: {
          type: 'string',
          description: 'Optional category filter for shader effects or font classifications (for generator="catalog").',
        },
        polarity: {
          type: 'string',
          enum: ['dark', 'light', 'mid'],
          description: 'Polarity filter (for catalog, style).',
        },
        animated: {
          type: 'boolean',
          description: 'Filter or force animated background state (for generator="background").',
        },
        pointer: {
          type: 'boolean',
          description: 'Filter or force pointer-reactive background state (for generator="background").',
        },
        limit: {
          type: 'number',
          description: 'Max rows to return (for generator="catalog", default 12).',
        },
      },
      required: ['generator'],
    },
  },
  {
    name: 'kb_lint',
    description:
      'Run the zero-token <70ms static anti-slop linter (57 rules) over built HTML/CSS/JS/MJS files: hygiene-only floor (does not replace visual composition, feel, UX flow, demo authenticity, or performance review). Returns compact JSON by default to avoid multi-turn truncation.',
    inputSchema: {
      type: 'object',
      properties: {
        dir: {
          type: 'string',
          description: 'Directory path containing built frontend files.',
        },
        compact: {
          type: 'boolean',
          description: 'Default true: compact JSON without verbose snippets to avoid multi-turn truncation. Set false for full snippets.',
        },
      },
      required: ['dir'],
    },
  },
];

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

function handleToolCall(params) {
  const name = params?.name;
  const args = params?.arguments || {};

  try {
    if (name === 'kb_route') {
      const effectiveMode = ['lite', 'standard', 'deep'].includes(String(args.mode || '').toLowerCase())
        ? String(args.mode).toLowerCase()
        : '';
      const modeBudget = effectiveMode === 'lite' ? 'micro' : effectiveMode === 'deep' ? 'deep' : effectiveMode === 'standard' ? 'standard' : '';
      const isBundle = Boolean(args.bundle);
      const routed = routeTask({
        task: args.task || '',
        archetype: args.archetype || '',
        stack: args.stack || [],
        budget: args.budget || modeBudget || 'standard',
        stage: args.stage || '',
        compact: isBundle ? true : Boolean(args.compact),
        mode: effectiveMode,
      });
      if (!isBundle) {
        if (effectiveMode) routed.mode = effectiveMode;
        return {
          content: [{ type: 'text', text: JSON.stringify(routed, null, 2) }],
        };
      }
      const cache = loadCompactCache();
      const bpFull = forgeBriefBlueprint({
        archetype: routed.archetype === 'unspecified' ? (args.archetype || 'marketing') : routed.archetype,
        domain: args.domain || args.task || '',
        seed: typeof args.seed === 'number' ? args.seed : 1,
      });
      const bundleMode = effectiveMode || 'standard';
      // In lite/standard bundles, blueprint already embeds the process/brief structure; skip workflow-design-process to cut duplicate chars.
      const bundleDocIds = (routed.docs || []).filter((d) =>
        bundleMode === 'deep' || d.id !== 'workflow-design-process'
      );
      const bundledDocs = [];
      for (const d of bundleDocIds) {
        let text = cache?.docs?.[d.id];
        if (!text) {
          const fullDoc = getDocById(d.id);
          text = fullDoc ? sliceDocument(fullDoc, 'compact') : '';
        }
        bundledDocs.push({ id: d.id, text });
      }
      const blueprint = {
        archetype: bpFull.archetype,
        domain: bpFull.domain,
        compositionDirections: bpFull.compositionDirections.map(({ id, name, structure, polarity }) => ({ id, name, structure, polarity })),
        selectedDirection: { id: bpFull.selectedDirection.id, name: bpFull.selectedDirection.name },
        directionInstruction: 'Pick best of 3 compositionDirections by structure, never color/radius swap.',
        typeVoice: bpFull.typeVoice,
        colorWorld: bpFull.colorWorld,
        navArchitecture: bpFull.navArchitecture,
        chapters: bpFull.chapters,
        bans: bpFull.bans.slice(0, 4),
      };
      const palRaw = forgePalette({
        preset: bpFull.colorWorld.preset,
        scheme: bpFull.colorWorld.scheme,
        harmony: bpFull.colorWorld.harmony,
      });
      const palette = {
        preset: palRaw.preset,
        polarity: palRaw.polarity,
        palette: palRaw.palette,
        css: palRaw.css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim(),
      };
      const payload = {
        mode: bundleMode,
        budget: routed.budget,
        budget_cap: routed.budget_cap,
        total_tokens_est: routed.total_tokens_est,
        archetype: routed.archetype,
        recommended_engines: routed.recommended_engines || [],
        bundledDocs,
        blueprint,
        palette,
        visualRefsPolicy: 'Skip kb_visual_refs unless mode==="deep".',
      };
      if (bundleMode !== 'lite') {
        const primaryEngineName = routed.recommended_engines?.[0] || 'choreo-motion';
        try {
          const eng = getCraftEngine(primaryEngineName);
          if (eng?.name && eng?.code) {
            const compactCode = eng.code
              .replace(/\/\*[\s\S]*?\*\//g, '')
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter((line) => line.length > 0 && !line.startsWith('//'))
              .join('\n');
            payload.engine = { name: eng.name, lines: eng.lines, code: compactCode };
          }
        } catch {
          // Omit engine cleanly if lookup fails
        }
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(payload) }],
      };
    }

    if (name === 'kb_read') {
      const ids = Array.isArray(args.ids) ? args.ids : [];
      if (ids.length === 0) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Provide at least one document id in "ids".' }],
        };
      }
      const mode = args.mode || 'principles';
      const compactCache = mode === 'compact' ? loadCompactCache() : null;
      const chunks = [];
      for (const id of ids) {
        if (mode === 'compact' && compactCache?.docs?.[id]) {
          chunks.push(compactCache.docs[id]);
          continue;
        }
        const doc = getDocById(id);
        if (!doc) {
          return {
            isError: true,
            content: [{ type: 'text', text: `Document id "${id}" not found.` }],
          };
        }
        chunks.push(sliceDocument(doc, mode));
      }
      return {
        content: [{ type: 'text', text: chunks.join('\n---\n\n') }],
      };
    }

    if (name === 'kb_search') {
      const matches = searchCorpus({
        query: args.query || '',
        domain: args.domain || '',
        layer: args.layer || '',
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(matches, null, 2) }],
      };
    }

    if (name === 'kb_checklist') {
      const checklist = getChecklist({
        phase: args.phase || 'review',
        archetype: args.archetype || '',
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(checklist, null, 2) }],
      };
    }

    if (name === 'kb_engine') {
      const engine = getCraftEngine(args.name || '');
      return {
        content: [{ type: 'text', text: JSON.stringify(engine, null, 2) }],
      };
    }

    if (name === 'kb_visual_refs') {
      const refs = getVisualRefs({
        mood: args.mood || '',
        archetype: args.archetype || '',
        limit: args.limit ?? 3,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(refs, null, 2) }],
      };
    }

    if (name === 'kb_forge') {
      const gen = String(args.generator || '').trim().toLowerCase();
      let output;
      if (gen === 'list') {
        output = { forges: listForges() };
      } else if (gen === 'blueprint') {
        output = forgeBriefBlueprint({
          archetype: args.archetype || 'marketing',
          domain: args.domain || '',
          seed: typeof args.seed === 'number' ? args.seed : 1,
        });
      } else if (gen === 'palette') {
        output = forgePalette({
          id: args.id || undefined,
          preset: args.preset || 'gallery-bone',
          hue: typeof args.hue === 'number' ? args.hue : undefined,
          dark: typeof args.dark === 'boolean' ? args.dark : undefined,
          scheme: args.scheme || 'minimal',
          harmony: args.harmony || 'neutral-signal',
        });
      } else if (gen === 'type-scale') {
        output = forgeTypeScale({
          pairing: args.pairing || 'neo-grotesque',
          density: args.density || 'balanced',
        });
      } else if (gen === 'layout') {
        output = forgeLayoutRhythm({
          maxWidth: typeof args.maxWidth === 'number' ? args.maxWidth : undefined,
          navHeight: typeof args.navHeight === 'number' ? args.navHeight : undefined,
          rhythm: args.rhythm || 'spacious',
        });
      } else if (gen === 'foundation') {
        output = forgeFoundationBundle({
          preset: args.preset || 'gallery-bone',
          hue: typeof args.hue === 'number' ? args.hue : undefined,
          dark: typeof args.dark === 'boolean' ? args.dark : undefined,
          scheme: args.scheme || 'minimal',
          harmony: args.harmony || 'neutral-signal',
          pairing: args.pairing || 'neo-grotesque',
          density: args.density || 'balanced',
          maxWidth: typeof args.maxWidth === 'number' ? args.maxWidth : undefined,
          navHeight: typeof args.navHeight === 'number' ? args.navHeight : undefined,
          rhythm: args.rhythm || 'spacious',
        });
      } else if (gen === 'iso-stage') {
        output = forgeIsometricStage({
          layers: Array.isArray(args.layers) ? args.layers : undefined,
          accentHex: args.accentHex || undefined,
          theme: args.theme || 'dark',
        });
      } else if (gen === 'conveyor-stage') {
        output = forgeConveyorStage({
          stations: Array.isArray(args.stations) ? args.stations : undefined,
          accentHex: args.accentHex || undefined,
          theme: args.theme || 'dark',
        });
      } else if (gen === 'icons') {
        output = forgeIconKit({
          size: typeof args.size === 'number' ? args.size : undefined,
          strokeWidth: typeof args.strokeWidth === 'number' ? args.strokeWidth : undefined,
        });
      } else if (gen === 'sprite') {
        output = forgePixelSprite({
          role: args.role || undefined,
          accentHex: args.accentHex || undefined,
        });
      } else if (gen === 'monument') {
        output = forgeMonumentWordmark({
          text: args.text || undefined,
          style: args.style || 'pixel',
          fill: args.fill || undefined,
          sideFill: args.sideFill || undefined,
          accentFill: args.accentFill || undefined,
          depth: typeof args.depth === 'number' ? args.depth : undefined,
        });
      } else if (gen === 'mosaic') {
        output = forgeMosaicSurface({
          colorToken: args.colorToken || undefined,
          seed: typeof args.seed === 'number' ? args.seed : undefined,
        });
      } else if (gen === 'catalog') {
        output = forgeCatalog({
          query: args.query || '',
          type: args.type || args.kind || '',
          category: args.category || '',
          polarity: args.polarity || '',
          limit: typeof args.limit === 'number' ? args.limit : 12,
        });
      } else if (gen === 'background') {
        output = forgeBackground({
          id: args.id || undefined,
          animated: typeof args.animated === 'boolean' ? args.animated : undefined,
          pointer: typeof args.pointer === 'boolean' ? args.pointer : undefined,
          query: args.query || '',
        });
      } else if (gen === 'style') {
        output = forgeStyle({
          id: args.id || undefined,
          polarity: args.polarity || '',
          query: args.query || '',
        });
      } else if (gen === 'footer') {
        output = forgeFooter({
          id: args.id || undefined,
          query: args.query || '',
        });
      } else {
        return {
          isError: true,
          content: [{ type: 'text', text: `Unknown generator "${gen}". Use list, blueprint, palette, type-scale, layout, foundation, catalog, background, style, footer, iso-stage, conveyor-stage, icons, sprite, monument, or mosaic.` }],
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
      };
    }

    if (name === 'kb_lint') {
      if (!args.dir) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Provide a directory path in "dir".' }],
        };
      }
      const report = lintBuildDir(String(args.dir));
      const isCompact = args.compact !== false;
      if (isCompact) {
        const compactReport = {
          ok: report.ok,
          scope: report.scope,
          filesScanned: report.filesScanned,
          durationMs: report.durationMs,
          errorCount: report.errorCount,
          warningCount: report.warningCount,
          issues: report.issues.map(({ rule, severity, file, line, message }) => ({ rule, severity, file, line, message })),
        };
        return {
          content: [{ type: 'text', text: JSON.stringify(compactReport) }],
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
      };
    }

    return {
      isError: true,
      content: [{ type: 'text', text: `Unknown tool: ${name}` }],
    };
  } catch (err) {
    return {
      isError: true,
      content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
    };
  }
}

function handleMessage(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  // Notifications have no id and expect no response
  if (id === undefined || id === null) {
    return;
  }

  if (method === 'initialize') {
    const requestedVersion = params?.protocolVersion || '2025-03-26';
    sendResult(id, {
      protocolVersion: requestedVersion,
      capabilities: {
        tools: {},
      },
      serverInfo: SERVER_INFO,
    });
    return;
  }

  if (method === 'ping') {
    sendResult(id, {});
    return;
  }

  if (method === 'tools/list') {
    sendResult(id, { tools: TOOLS });
    return;
  }

  if (method === 'tools/call') {
    sendResult(id, handleToolCall(params));
    return;
  }

  sendError(id, -32601, `Method not found: ${method}`);
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  let idx;
  while ((idx = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    try {
      const msg = JSON.parse(line);
      handleMessage(msg);
    } catch (err) {
      sendError(null, -32700, `Parse error: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
});

process.stdin.on('end', () => {
  process.exit(0);
});
