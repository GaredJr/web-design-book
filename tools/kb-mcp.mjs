#!/usr/bin/env node
import {
  getChecklist,
  getCraftEngine,
  getDocById,
  getVisualRefs,
  routeTask,
  searchCorpus,
  sliceDocument,
} from './lib/kb-core.mjs';

const SERVER_INFO = {
  name: 'frontend-design-kb',
  version: '4.0.0',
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
          description: 'Optional v4.0 staged workflow phase (brief <=2600 tok, build <=4200 tok + engine hints, review <=2600 tok).',
        },
      },
      required: ['task'],
    },
  },
  {
    name: 'kb_read',
    description:
      'Read one or more KB documents by ID using progressive disclosure slices (summary, principles, or full).',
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
          enum: ['summary', 'principles', 'full'],
          description: 'Disclosure depth: summary (~90 tok), principles (~350-600 tok), or full.',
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
      'List or retrieve parameterized zero-dependency craft engines (webgl-light-field, kinetic-scroll-stage, tactile-spring-controls) on demand.',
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
      const routed = routeTask({
        task: args.task || '',
        archetype: args.archetype || '',
        stack: args.stack || [],
        budget: args.budget || 'standard',
        stage: args.stage || '',
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(routed, null, 2) }],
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
      const chunks = [];
      for (const id of ids) {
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
