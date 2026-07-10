/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as fs from "fs";
import * as path from "path";

interface IOrphanProjectEntry {
  projectId: string;
  source: string;
  createdAt: string;
}

interface IOrphanProjectRegistry {
  projects: IOrphanProjectEntry[];
}

const REGISTRY_PATH = path.resolve(
  process.cwd(),
  ".auth",
  "orphaned-projects.json"
);

function readRegistry(): IOrphanProjectRegistry {
  if (!fs.existsSync(REGISTRY_PATH)) {
    return { projects: [] };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf-8")) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return { projects: [] };
    }
    const projects = (parsed as { projects?: unknown }).projects;
    if (!Array.isArray(projects)) {
      return { projects: [] };
    }
    return {
      projects: projects
        .filter(
          (p): p is IOrphanProjectEntry =>
            !!p &&
            typeof p === "object" &&
            typeof (p as { projectId?: unknown }).projectId === "string"
        )
        .map((p) => ({
          projectId: p.projectId,
          source: p.source,
          createdAt: p.createdAt,
        })),
    };
  } catch {
    return { projects: [] };
  }
}

function writeRegistry(registry: IOrphanProjectRegistry): void {
  const dir = path.dirname(REGISTRY_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + "\n", "utf-8");
}

export function registerOrphanProject(projectId: string, source: string): void {
  const registry = readRegistry();
  if (registry.projects.some((p) => p.projectId === projectId)) {
    return;
  }
  registry.projects.push({
    projectId,
    source,
    createdAt: new Date().toISOString(),
  });
  writeRegistry(registry);
}

export function unregisterOrphanProject(projectId: string): void {
  const registry = readRegistry();
  const next = registry.projects.filter((p) => p.projectId !== projectId);
  if (next.length === registry.projects.length) {
    return;
  }
  writeRegistry({ projects: next });
}

export function readOrphanProjectIds(): string[] {
  return readRegistry().projects.map((p) => p.projectId);
}

export function getOrphanProjectRegistryPath(): string {
  return REGISTRY_PATH;
}