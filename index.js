import { spawn } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BUNDLED_SKILL_RANK } from "@deepseek-ai/dsh-skill";
import { defineTool } from "@deepseek-ai/dsh-tools";

const PORT = 47321;
const here = path.dirname(fileURLToPath(import.meta.url));
const hostExe = path.join(here, "host", "EasyWriteClient.DshHost.exe");
const catalog = JSON.parse(readFileSync(path.join(here, "tools.json"), "utf8"));

function fieldSpec(schema) {
  const properties = schema && schema.properties ? schema.properties : {};
  const required = new Set(Array.isArray(schema && schema.required) ? schema.required : []);
  const spec = {};
  for (const [name, raw] of Object.entries(properties)) {
    const type = raw && raw.type;
    const simple = type === "string" || type === "number" || type === "integer" || type === "boolean";
    const field = {
      type: simple ? type : "json",
      description: (raw && raw.description) || name
    };
    if (required.has(name)) {
      field.required = true;
    }
    spec[name] = field;
  }
  return spec;
}

function connect() {
  return new Promise((resolve, reject) => {
    const socket = net.connect(PORT, "127.0.0.1");
    const fail = (error) => {
      socket.destroy();
      reject(error);
    };
    socket.once("connect", () => resolve(socket));
    socket.once("error", fail);
  });
}

async function waitForPort() {
  const started = Date.now();
  let last = null;
  while (Date.now() - started < 8000) {
    try {
      const socket = await connect();
      socket.end();
      return;
    } catch (error) {
      last = error;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw last || new Error("本机程序没有在 127.0.0.1:47321 听端口");
}

let starting = null;

function ensureHost() {
  if (!starting) {
    starting = (async () => {
      try {
        await connect().then((socket) => socket.end());
        return;
      } catch {
        const child = spawn(hostExe, [], { stdio: "ignore", windowsHide: true });
        child.once("error", () => {});
        await waitForPort();
      }
    })().finally(() => {
      starting = null;
    });
  }
  return starting;
}

function callHost(payload) {
  return new Promise((resolve, reject) => {
    connect().then((socket) => {
      let buf = "";
      socket.setEncoding("utf8");
      socket.on("data", (chunk) => {
        buf += chunk;
        const end = buf.indexOf("\n");
        if (end >= 0) {
          socket.end();
          try {
            resolve(JSON.parse(buf.slice(0, end)));
          } catch (error) {
            reject(error);
          }
        }
      });
      socket.on("error", () => reject(new Error("连不上本机程序")));
      socket.write(JSON.stringify(payload) + "\n");
    }).catch(reject);
  });
}

async function invoke(method, parameters, sessionId) {
  await ensureHost();
  const reply = await callHost({
    id: String(Date.now()),
    op: "invoke",
    method,
    session_id: sessionId || "",
    parameters: parameters || {}
  });
  if (!reply.ok) {
    throw new Error(reply.error || "工具执行失败");
  }
  return reply.data == null ? "" : reply.data;
}

export const name = "swee-work";

function skillFiles(dir, out) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      skillFiles(full, out);
    } else if (name === "SKILL.md") {
      out.push(full);
    }
  }
}

function parseSkill(raw, file) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(raw);
  if (!frontmatter) {
    throw new Error(file + " 没有 frontmatter");
  }
  const block = frontmatter[1];
  const name = /^name:\s*(\S+)/m.exec(block);
  if (!name) {
    throw new Error(file + " 没有登记名");
  }
  let description = "";
  const folded = /^description:\s*>-\s*\r?\n([\s\S]*)$/m.exec(block);
  if (folded) {
    description = folded[1].split(/\r?\n/).map((line) => line.trim()).filter(Boolean).join(" ");
  } else {
    const plain = /^description:\s*(.+)$/m.exec(block);
    description = plain ? plain[1].trim() : "";
  }
  if (!description) {
    throw new Error(file + " 没有 description");
  }
  return {
    name: name[1],
    description,
    content: raw.slice(frontmatter[0].length).trim()
  };
}

export function apply(ctx) {
  for (const tool of catalog) {
    ctx.tools.register(defineTool({
      name: tool.name,
      description: tool.description,
      parameters: fieldSpec(tool.parameters),
      output: {
        schema: { type: "json" },
        render: (_args, value) => [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }]
      },
      async execute(args, exec) {
        const sessionId = exec && exec.agent && exec.agent.id ? String(exec.agent.id) : "";
        return invoke(tool.client_method, args, sessionId);
      }
    }));
  }

  const skillsDir = path.join(here, "skills");
  ctx.skills.registerProvider(() => ({
    name: "swee-work",
    async list() {
      const files = [];
      skillFiles(skillsDir, files);
      const candidates = files.map((file) => {
        const skill = parseSkill(readFileSync(file, "utf8"), file);
        const directory = path.dirname(file);
        return {
          name: skill.name,
          description: skill.description,
          invocation: { modelInvocable: true, userInvocable: true },
          provider: "swee-work",
          source: "bundled",
          rank: BUNDLED_SKILL_RANK,
          resourceBase: { kind: "directory", path: directory.split(path.sep).join("/") },
          locator: file
        };
      });
      return { candidates, complete: true };
    },
    async get(candidate) {
      const skill = parseSkill(readFileSync(candidate.locator, "utf8"), candidate.locator);
      const { rank, locator, ...summary } = candidate;
      return { ...summary, content: skill.content };
    }
  }));
}
