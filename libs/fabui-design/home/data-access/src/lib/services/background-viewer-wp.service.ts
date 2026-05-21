import { Injectable, inject, signal } from '@angular/core';
import { FabUi3DViewerService, IFabItem, parseWorkPackagesFromPropertySets, getSeedsForTrimbleProject } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { firstValueFrom } from 'rxjs';
import { filter, take, timeout, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import type { FileEntry, FSObject, Project as TcSdkProject } from 'trimble-connect-sdk';

/** Minimal viewer surface used for background WP extraction */
interface BackgroundViewerApi {
  getModels?: () => Promise<unknown[]> | unknown[];
  getPropertySets?: (modelId: string) => Promise<unknown[]>;
  queryPropertySets?: (filter: { modelId: string }) => Promise<unknown[]>;
  settings?: { continuousRendering?: boolean };
}

const MODEL_EXTENSIONS = [
  '.ifc',
  '.trb',
  '.rvt',
  '.nwd',
  '.nwc',
  '.dwg',
  '.dxf',
  '.skp',
  '.3dm',
  '.fbx',
  '.obj',
  '.stl',
  '.stp',
  '.step',
] as const;

/** Snapshot trees may nest folders via `children` (see FSObject extensions in TC payloads). */
type FsTreeNode = FSObject & { children?: FsTreeNode[] };

function flattenFsObjects(nodes: FSObject[] | undefined): FSObject[] {
  if (!nodes?.length) return [];
  const out: FSObject[] = [];
  for (const n of nodes) {
    out.push(n);
    const kids = (n as FsTreeNode).children;
    if (kids?.length) {
      out.push(...flattenFsObjects(kids));
    }
  }
  return out;
}

function fileHasModelExtension(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return MODEL_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function getTrbFormatIfNeeded(fileName?: string): string | undefined {
  if (!fileName) return undefined;
  const ext = fileName.toLowerCase().split('.').pop();
  return ['ifc', 'rvt', 'skp', 'tekla'].includes(ext || '') ? 'trb' : undefined;
}

function sortModelCandidates(files: FSObject[]): FSObject[] {
  const modelFiles = files.filter((f) => f.tp?.toLowerCase() === 'file' && fileHasModelExtension(f.nm || ''));
  return [...modelFiles].sort((a, b) => {
    const aTrb = (a.nm || '').toLowerCase().endsWith('.trb');
    const bTrb = (b.nm || '').toLowerCase().endsWith('.trb');
    if (aTrb && !bTrb) return -1;
    if (!aTrb && bTrb) return 1;
    return 0;
  });
}

function fetchModelArrayBuffer(url: string): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'arraybuffer';
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response as ArrayBuffer);
      } else {
        reject(new Error(`Failed to fetch model: ${xhr.status} ${xhr.statusText}`));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while fetching model'));
    xhr.send();
  });
}

async function waitForWeb3dViewer(host: HTMLElement, timeoutMs: number): Promise<BackgroundViewerApi> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const el = host.querySelector('web3d-viewer') as BackgroundViewerApi | null;
    if (el && typeof el.getModels === 'function') {
      return el;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`web3d-viewer did not become ready within ${timeoutMs / 1000}s`);
}

async function pollModelPresent(
  viewer: BackgroundViewerApi,
  fileId: string,
  timeoutMs: number
): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, 500));
    try {
      const models = (await viewer.getModels?.()) ?? [];
      const list = (Array.isArray(models) ? models : []) as { modelId?: string }[];
      const hit = list.find(
        (m) =>
          m?.modelId === fileId ||
          m?.modelId === `${fileId}.trb` ||
          (typeof m?.modelId === 'string' && m.modelId.includes(fileId))
      );
      if (hit?.modelId) {
        return String(hit.modelId);
      }
      const nonMarkup = list.filter((m) => m?.modelId !== 'markup');
      if (nonMarkup.length === 1 && nonMarkup[0]?.modelId) {
        return String(nonMarkup[0].modelId);
      }
    } catch {
      /* poll */
    }
  }
  throw new Error(`Model ${fileId} did not appear in viewer within ${timeoutMs / 1000}s`);
}

async function loadWorkPackagesFromViewerApi(viewer: BackgroundViewerApi, modelId: string): Promise<IFabItem[]> {
  let propertySets: any[] = [];

  if (viewer.getPropertySets && typeof viewer.getPropertySets === 'function') {
    try {
      propertySets = (await viewer.getPropertySets(modelId)) ?? [];
    } catch {
      propertySets = [];
    }
  }

  if ((!propertySets || propertySets.length === 0) && viewer.queryPropertySets) {
    try {
      const allPropertySets = await viewer.queryPropertySets({ modelId });
      if (allPropertySets && Array.isArray(allPropertySets)) {
        propertySets = allPropertySets.filter((pset: any) => {
          const name = (pset.name || pset.setName || '').toLowerCase();
          return (
            name.includes('workpackage') ||
            name.includes('work_package') ||
            name.includes('wp') ||
            (name.includes('fab') && name.includes('work'))
          );
        });
      }
    } catch {
      propertySets = [];
    }
  }

  return parseWorkPackagesFromPropertySets(propertySets, modelId);
}

function removeHost(host: HTMLElement | null): void {
  if (host?.parentNode) {
    host.parentNode.removeChild(host);
  }
}

/**
 * Loads one Trimble Connect model in a hidden tc-fab-viewer-3d instance and reads work packages from property sets.
 */
@Injectable({ providedIn: 'root' })
export class BackgroundViewerWpService {
  private readonly projectsService = inject(ProjectsService);
  private readonly fabUi3D = inject(FabUi3DViewerService);
  private readonly projectsFacade = inject(ProjectsFacade);

  private readonly rawFabWorkPackagesInternal = signal<IFabItem[]>([]);
  private readonly loadingInternal = signal(false);
  private readonly errorInternal = signal<string | null>(null);

  private loadGeneration = 0;
  private cacheTcId: string | null = null;
  private loadSucceededForCachedProject = false;

  /** Work packages parsed from the model (IFabItem, fabItemType wp). */
  readonly rawFabWorkPackages = this.rawFabWorkPackagesInternal.asReadonly();
  readonly loading = this.loadingInternal.asReadonly();
  readonly error = this.errorInternal.asReadonly();

  clear(): void {
    this.loadGeneration++;
    this.rawFabWorkPackagesInternal.set([]);
    this.errorInternal.set(null);
    this.loadingInternal.set(false);
    this.cacheTcId = null;
    this.loadSucceededForCachedProject = false;
  }

  /**
   * Loads WPs for the given Trimble Connect project (UUID).
   * Skips repeated work when the same project was loaded successfully already this session.
   */
  async loadWorkPackagesForProject(tcProjectId: string): Promise<void> {
    if (!tcProjectId) {
      this.clear();
      return;
    }

    if (this.cacheTcId === tcProjectId && this.loadSucceededForCachedProject) {
      return;
    }

    const gen = ++this.loadGeneration;
    this.loadingInternal.set(true);
    this.errorInternal.set(null);

    let host: HTMLElement | null = null;

    try {
      const snapshot = await firstValueFrom(this.projectsService.getFilesAndFolders(tcProjectId));
      const flat = flattenFsObjects(snapshot.items ?? []);
      const candidates = sortModelCandidates(flat);
      const candidate = candidates[0];

      if (!candidate?.id) {
        if (gen === this.loadGeneration) {
          this.rawFabWorkPackagesInternal.set([]);
          this.cacheTcId = tcProjectId;
          this.loadSucceededForCachedProject = true;
        }
        return;
      }

      const fileId = candidate.id;
      const fileName = candidate.nm ?? '';

      host = document.createElement('tc-fab-viewer-3d');
      host.setAttribute('web3d-path', '/assets/web3d/');
      host.setAttribute('show-toolbar', 'false');
      host.style.cssText =
        'position:fixed;left:-9999px;top:0;width:512px;height:384px;opacity:0;pointer-events:none;z-index:-1;';
      document.body.appendChild(host);

      const viewerApi = await waitForWeb3dViewer(host, 30_000);
      if (gen !== this.loadGeneration) return;

      if (viewerApi.settings) {
        viewerApi.settings.continuousRendering = true;
      }

      let modelLoadUrl: string;
      try {
        const format = getTrbFormatIfNeeded(fileName);
        const dl = await this.fabUi3D.getConnectFileDownloadUrl(fileId, format);
        modelLoadUrl = dl.url;
      } catch (downloadError: unknown) {
        const err = downloadError as { status?: number };
        const format = getTrbFormatIfNeeded(fileName);
        if (err?.status === 404 && format === 'trb') {
          const tcProject = await firstValueFrom(
            this.projectsFacade.selectedProject$.pipe(
              filter((p) => !!p && p.id === tcProjectId),
              take(1),
              timeout(8000),
              catchError(() => of(null))
            )
          );
          if (!tcProject) {
            throw new Error('Trimble project context unavailable for model conversion');
          }
          await this.fabUi3D.convertFileToTRB(tcProject as unknown as TcSdkProject, candidate as FileEntry);
          const dl2 = await this.fabUi3D.getConnectFileDownloadUrl(fileId, 'trb');
          modelLoadUrl = dl2.url;
        } else {
          throw downloadError;
        }
      }

      const buf = await fetchModelArrayBuffer(modelLoadUrl);
      if (gen !== this.loadGeneration) return;

      const viewerHost = host as HTMLElement & { modelId?: string; modelData?: ArrayBuffer };
      if (viewerHost.modelData !== undefined) {
        viewerHost.modelData = undefined;
        await new Promise((r) => setTimeout(r, 0));
      }
      viewerHost.modelId = fileId;
      viewerHost.modelData = buf;

      window.dispatchEvent(new Event('resize'));

      const viewerModelId = await pollModelPresent(viewerApi, fileId, 60_000);
      if (gen !== this.loadGeneration) return;

      const wpsFromProps = await loadWorkPackagesFromViewerApi(viewerApi, viewerModelId);
      const fallbackSeed = getSeedsForTrimbleProject(tcProjectId).flatMap((s) => s.workPackages);
      const wps = wpsFromProps.length > 0 ? wpsFromProps : fallbackSeed;

      if (gen === this.loadGeneration) {
        this.rawFabWorkPackagesInternal.set(wps);
        this.cacheTcId = tcProjectId;
        this.loadSucceededForCachedProject = true;
      }
    } catch (e: unknown) {
      if (gen === this.loadGeneration) {
        const message = e instanceof Error ? e.message : String(e);
        this.errorInternal.set(message);
        this.rawFabWorkPackagesInternal.set([]);
        this.loadSucceededForCachedProject = false;
      }
    } finally {
      removeHost(host);
      if (gen === this.loadGeneration) {
        this.loadingInternal.set(false);
      }
    }
  }
}
