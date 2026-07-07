import { Injectable, inject } from '@angular/core';
import { Params, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DashboardModelContextService } from './dashboard-model-context.service';
import { FocusNavigationContext, FocusNavigationContextService } from './focus-navigation-context.service';
import { NavigationOriginService } from './navigation-origin.service';
import {
  findRuntimeModelKeyForWorkPackageId,
  findSeedForWorkPackageId,
  ModelWpSeed,
} from '../mock-data/model-work-packages.mock';
import { IFabItem } from '../models/assembly.model';

/** Corsa project or WP-domain mock project shape — enough to resolve TC display name */
export interface WpFocusParentProjectRef {
  id: string;
  name?: string;
  trimbleConnect?: { projectId?: string; projectName?: string };
  /** WP-domain mocks use this flat field */
  trimbleConnectProjectName?: string;
}

function wpFocusTrimbleDisplayName(p: WpFocusParentProjectRef | undefined): string {
  if (!p) return '';
  const nested = p.trimbleConnect?.projectName?.trim();
  if (nested) return nested;
  const flat = p.trimbleConnectProjectName?.trim();
  if (flat) return flat;
  return p.name?.trim() ?? '';
}

/** Loaded-model hint for /viewer-3d WP focus flow */
export interface WpFocusModelRef {
  modelId: string;
  modelName: string;
}

/**
 * Bridges WP list/home/project-detail clicks → `/viewer-3d?wpFocus=true`.
 * Resolves Trimble Connect UUID + first loadable model file by Corsa TC display name.
 */
export interface WpFocusNavigationContext {
  /** Trimble Connect project UUID (NgRx `selectProject`) */
  trimbleConnectProjectId: string;
  models: WpFocusModelRef[];
  workPackageId: string;
  workPackageName: string;
  corsaProjectId: string;
}

/** Mirrors {@link isWorkPackagePendingModelDefinition} without coupling shared/data-access → work-packages. */
export function isWpPendingModelScope(wp: { assemblyCount: number; totalItems: number }): boolean {
  return wp.assemblyCount === 0 && wp.totalItems === 0;
}

const MODEL_EXTENSIONS = ['.ifc', '.trb', '.rvt', '.nwd', '.nwc', '.dwg', '.dxf', '.skp', '.fbx', '.obj', '.stl'];

type FsTreeRow = { tp?: string; nm?: string; id?: string; children?: FsTreeRow[] };

function flattenFsObjects(nodes: FsTreeRow[] | undefined): FsTreeRow[] {
  if (!nodes?.length) return [];
  const out: FsTreeRow[] = [];
  for (const n of nodes) {
    out.push(n);
    if (n.children?.length) {
      out.push(...flattenFsObjects(n.children));
    }
  }
  return out;
}

function pickModelFileForWorkPackageOrFirst(
  items: FsTreeRow[] | undefined,
  workPackageId: string,
  trimbleConnectProjectId?: string
): { modelId: string; modelName: string } | null {
  const flat = flattenFsObjects(items);
  const modelFiles = flat.filter((file) => {
    if (file.tp?.toLowerCase() !== 'file') return false;
    const name = (file.nm || '').toLowerCase();
    return MODEL_EXTENSIONS.some((ext) => name.endsWith(ext));
  });
  const seed = findSeedForWorkPackageId(workPackageId, trimbleConnectProjectId);
  if (seed) {
    const hit = modelFiles.find((f) => (f.nm || '').toLowerCase() === seed.modelFileName.toLowerCase());
    if (hit?.id) {
      return { modelId: hit.id, modelName: hit.nm || seed.modelFileName };
    }
    // Fallback: match by the stable TC file id stored on the seed
    if (seed.trimbleFileId) {
      const byId = modelFiles.find((f) => f.id === seed.trimbleFileId);
      if (byId?.id) {
        return { modelId: byId.id, modelName: byId.nm || seed.modelFileName };
      }
    }
  }

  // Runtime-created work packages: resolve the panel model key (TC file id)
  // that they were created against, so we don't fall back to the first file.
  const runtimeModelKey = findRuntimeModelKeyForWorkPackageId(workPackageId);
  if (runtimeModelKey) {
    const hit = modelFiles.find((f) => f.id === runtimeModelKey || f.id === `${runtimeModelKey}.trb`);
    if (hit?.id) {
      return { modelId: hit.id, modelName: hit.nm || 'Model' };
    }
  }

  const first = modelFiles[0];
  if (!first?.id) return null;
  return { modelId: first.id, modelName: first.nm || 'Model' };
}

/** Describes where to navigate back to after the viewer or focus page. */
export interface WpFocusReturnTarget {
  commands: readonly string[];
  queryParams?: Params;
  /** Override the route used for the focus page. Defaults to '/focus'. */
  focusPath?: string;
}

@Injectable({ providedIn: 'root' })
export class WpFocusContextService {
  private readonly tcProjects = inject(ProjectsService);
  private readonly focusNav = inject(FocusNavigationContextService);
  private readonly dashboardModelCtx = inject(DashboardModelContextService);
  private readonly navigationOrigin = inject(NavigationOriginService);

  private context: WpFocusNavigationContext | null = null;

  setContext(ctx: WpFocusNavigationContext): void {
    this.context = ctx;
  }

  getAndClear(): WpFocusNavigationContext | null {
    const ctx = this.context;
    this.context = null;
    return ctx;
  }

  hasContext(): boolean {
    return this.context !== null;
  }

  /**
   * Maps Corsa `trimbleConnect.projectName` (or project name) to a TC UUID + first 3D file.
   */
  resolveTrimbleProjectAndFirstModel(
    trimbleConnectDisplayName: string,
    workPackageId?: string
  ): Observable<{
    trimbleConnectProjectUuid: string;
    modelId: string;
    modelName: string;
  } | null> {
    const search = trimbleConnectDisplayName.trim().toLowerCase();
    if (!search) return of(null);

    return this.tcProjects.getAllProjects().pipe(
      switchMap((tcProjects) => {
        const target = tcProjects.find((p) => (p.name || '').toLowerCase().includes(search));
        if (!target?.id) return of(null);
        return this.tcProjects.getFilesAndFolders(target.id).pipe(
          map((result) => {
            const picked = pickModelFileForWorkPackageOrFirst(
              result.items as FsTreeRow[],
              workPackageId ?? '',
              target.id
            );
            if (!picked) return null;
            return {
              trimbleConnectProjectUuid: target.id,
              modelId: picked.modelId,
              modelName: picked.modelName,
            };
          })
        );
      })
    );
  }

  /** When Corsa already stores a real Connect project id (opaque UUID), skip name lookup. */
  resolveFirstModelForTrimbleProjectUuid(
    trimbleProjectUuid: string,
    workPackageId?: string
  ): Observable<{
    trimbleConnectProjectUuid: string;
    modelId: string;
    modelName: string;
  } | null> {
    const id = trimbleProjectUuid.trim();
    if (!id) return of(null);
    return this.tcProjects.getFilesAndFolders(id).pipe(
      map((result) => {
        const picked = pickModelFileForWorkPackageOrFirst(
          result.items as FsTreeRow[],
          workPackageId ?? '',
          id
        );
        if (!picked) return null;
        return {
          trimbleConnectProjectUuid: id,
          modelId: picked.modelId,
          modelName: picked.modelName,
        };
      })
    );
  }

  /**
   * Resolve TC project + model from static seed data when live TC API is unavailable.
   * Returns null when no seed exists for this work package.
   */
  private resolveFocusFromSeed(
    workPackageId: string,
    parentProject: WpFocusParentProjectRef | undefined
  ): { trimbleConnectProjectUuid: string; modelId: string; modelName: string } | null {
    const seed: ModelWpSeed | undefined = findSeedForWorkPackageId(
      workPackageId,
      parentProject?.trimbleConnect?.projectId?.trim()
    );
    if (!seed) return null;

    const tcProjectId =
      seed.trimbleConnectProjectId || parentProject?.trimbleConnect?.projectId?.trim();
    if (!tcProjectId) return null;

    const modelId = seed.trimbleFileId || seed.modelId;
    if (!modelId) return null;

    return {
      trimbleConnectProjectUuid: tcProjectId,
      modelId,
      modelName: seed.modelFileName,
    };
  }

  /**
   * Open the FAB Focus page for a work package (single-WP context), resolving TC project + model file.
   * Falls back to seed data when the live TC API is unreachable.
   * Pass `returnTarget` to record where the viewer/focus "back" button should return.
   */
  navigateWorkPackageToFocusPage(
    wp: { id: string; name: string; assemblyCount: number; totalItems: number },
    parentProject: WpFocusParentProjectRef | undefined,
    router: Router,
    toast: MepToastService,
    returnTarget?: WpFocusReturnTarget
  ): void {
    this.resolveFocusModelAndNavigate(wp.id, parentProject, router, toast, returnTarget, (resolved, modelRef) => ({
      focusType: 'workPackage',
      trimbleConnectProjectId: resolved.trimbleConnectProjectUuid,
      projectName: parentProject?.name?.trim() || wpFocusTrimbleDisplayName(parentProject) || undefined,
      models: [modelRef],
      bomScheduleModels: [modelRef],
      workPackageId: wp.id,
      workPackageName: wp.name,
    }));
  }

  /**
   * Open the FAB Focus page for a single assembly, resolving TC project + model file for its work package.
   */
  navigateAssemblyToFocusPage(
    assembly: Pick<IFabItem, 'id' | 'name' | 'itemIds' | 'assemblyColor' | 'fabDataAssembly'>,
    wp: { id: string; name: string },
    parentProject: WpFocusParentProjectRef | undefined,
    router: Router,
    toast: MepToastService,
    returnTarget?: WpFocusReturnTarget
  ): void {
    this.resolveFocusModelAndNavigate(wp.id, parentProject, router, toast, returnTarget, (resolved, modelRef) => ({
      focusType: 'assembly',
      trimbleConnectProjectId: resolved.trimbleConnectProjectUuid,
      projectName: parentProject?.name?.trim() || wpFocusTrimbleDisplayName(parentProject) || undefined,
      models: [modelRef],
      bomScheduleModels: [modelRef],
      assemblyId: assembly.id,
      assemblyName: assembly.name,
      assemblyItemIds: assembly.itemIds ?? [],
      assemblyColor: assembly.assemblyColor,
      assemblyPartCount: assembly.itemIds?.length ?? 0,
      assemblyStatus: assembly.fabDataAssembly?.assemblyStatus,
      workPackageId: wp.id,
      workPackageName: wp.name,
    }));
  }

  private resolveFocusModelAndNavigate(
    workPackageId: string,
    parentProject: WpFocusParentProjectRef | undefined,
    router: Router,
    toast: MepToastService,
    returnTarget: WpFocusReturnTarget | undefined,
    buildContext: (
      resolved: { trimbleConnectProjectUuid: string; modelId: string; modelName: string },
      modelRef: { modelId: string; modelName: string }
    ) => FocusNavigationContext
  ): void {
    if (returnTarget) {
      this.navigationOrigin.setReturnTarget(returnTarget.commands, returnTarget.queryParams);
    }
    const nestedPid = parentProject?.trimbleConnect?.projectId?.trim();
    const useDirectConnectProjectId = !!nestedPid && !/^tc-/i.test(nestedPid);

    if (!parentProject?.id) {
      toast.warning('Cannot open Focus: missing project context.');
      return;
    }

    const focusRoute = returnTarget?.focusPath ?? '/focus';
    const navigateToFocus = (
      resolved: { trimbleConnectProjectUuid: string; modelId: string; modelName: string }
    ): void => {
      this.dashboardModelCtx.getAndClear();
      const modelRef = { modelId: resolved.modelId, modelName: resolved.modelName };
      this.focusNav.setContext(buildContext(resolved, modelRef));
      void router.navigate([focusRoute], { queryParams: { focusContext: 'true' } });
    };

    const finishNavigate = (
      resolved: { trimbleConnectProjectUuid: string; modelId: string; modelName: string } | null
    ): void => {
      if (resolved) {
        navigateToFocus(resolved);
        return;
      }
      const seedFallback = this.resolveFocusFromSeed(workPackageId, parentProject);
      if (seedFallback) {
        navigateToFocus(seedFallback);
        return;
      }
      toast.warning('Could not find model files for this Trimble Connect project.');
    };

    const handleError = (): void => {
      const seedFallback = this.resolveFocusFromSeed(workPackageId, parentProject);
      if (seedFallback) {
        navigateToFocus(seedFallback);
        return;
      }
      toast.error('Failed to load Trimble Connect files for Focus navigation.');
    };

    if (useDirectConnectProjectId && nestedPid) {
      this.resolveFirstModelForTrimbleProjectUuid(nestedPid, workPackageId)
        .pipe(take(1))
        .subscribe({ next: finishNavigate, error: handleError });
      return;
    }

    const tcName = wpFocusTrimbleDisplayName(parentProject);
    if (!tcName) {
      const seedFallback = this.resolveFocusFromSeed(workPackageId, parentProject);
      if (seedFallback) {
        navigateToFocus(seedFallback);
        return;
      }
      toast.warning('Cannot open Focus: project has no Trimble Connect mapping.');
      return;
    }

    this.resolveTrimbleProjectAndFirstModel(tcName, workPackageId)
      .pipe(take(1))
      .subscribe({ next: finishNavigate, error: handleError });
  }

  /**
   * @deprecated Prefer {@link navigateWorkPackageToFocusPage} for WP list navigation.
   * Validates WP + Corsa project, resolves TC + model, stores context, navigates to viewer.
   * Pass `returnTarget` to record where the viewer "back" button should return.
   */
  navigateWorkPackageToViewer3d(
    wp: { id: string; name: string; assemblyCount: number; totalItems: number },
    parentProject: WpFocusParentProjectRef | undefined,
    router: Router,
    toast: MepToastService,
    returnTarget?: WpFocusReturnTarget
  ): void {
    if (returnTarget) {
      this.navigationOrigin.setReturnTarget(returnTarget.commands, returnTarget.queryParams);
    }
    const nestedPid = parentProject?.trimbleConnect?.projectId?.trim();
    const useDirectConnectProjectId = !!nestedPid && !/^tc-/i.test(nestedPid);

    if (!parentProject?.id) {
      toast.warning('Cannot open 3D: missing project context.');
      return;
    }

    const finishNavigate = (
      resolved: { trimbleConnectProjectUuid: string; modelId: string; modelName: string } | null
    ): void => {
      if (!resolved) {
        toast.warning('Could not find model files for this Trimble Connect project.');
        return;
      }
      this.setContext({
        trimbleConnectProjectId: resolved.trimbleConnectProjectUuid,
        models: [{ modelId: resolved.modelId, modelName: resolved.modelName }],
        workPackageId: wp.id,
        workPackageName: wp.name,
        corsaProjectId: parentProject.id,
      });
      void router.navigate(['/viewer-3d'], { queryParams: { wpFocus: 'true' } });
    };

    if (useDirectConnectProjectId && nestedPid) {
      this.resolveFirstModelForTrimbleProjectUuid(nestedPid, wp.id)
        .pipe(take(1))
        .subscribe({
          next: finishNavigate,
          error: () => toast.error('Failed to load Trimble Connect files for 3D navigation.'),
        });
      return;
    }

    const tcName = wpFocusTrimbleDisplayName(parentProject);
    if (!tcName) {
      toast.warning('Cannot open 3D: project has no Trimble Connect mapping.');
      return;
    }

    this.resolveTrimbleProjectAndFirstModel(tcName, wp.id)
      .pipe(take(1))
      .subscribe({
        next: finishNavigate,
        error: () => toast.error('Failed to resolve Trimble Connect project for 3D navigation.'),
      });
  }
}
