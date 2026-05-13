/**
 * Assembly NgRx Effects
 *
 * Handles side effects for assembly operations including:
 * - Loading assembly data
 * - Creating and updating assemblys
 * - Generating previews and suggestions
 */

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, from } from 'rxjs';
import { map, catchError, switchMap, mergeMap, tap } from 'rxjs/operators';
import { AssemblyCreationService } from '../../services/assembly/assembly-creation.service';
import { RunBuilderService } from '../../services/assembly/run-builder.service';
import { ViewerIntegrationService } from '../../services/assembly/viewer-integration.service';
import { ConnectedElementSelectionService } from '../../services/assembly/connected-element-selection.service';
import { IFabItem, DomainType, getNextAssemblyColor, getNextWorkPackageColor } from '../../models/assembly.model';
import { FabItemHelper } from '../../models/assembly-helpers.model';
import * as AssemblyActions from './assembly.actions';

@Injectable()
export class AssemblyEffects {
  private actions$ = inject(Actions);
  private assemblyCreationService = inject(AssemblyCreationService);
  private runBuilderService = inject(RunBuilderService);
  private viewerIntegration = inject(ViewerIntegrationService);
  private connectedElementSelection = inject(ConnectedElementSelectionService);

  // ============================================
  // LOAD ASSEMBLY DATA
  // ============================================

  loadAssemblyData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.loadAssemblyData),
      mergeMap((action) => {
        // Try to load assemblies from the viewer/model
        return from(this.loadAssembliesFromModel(action.modelId)).pipe(
          map((items) =>
            AssemblyActions.loadAssemblyDataSuccess({
              modelId: action.modelId,
              items,
            })
          ),
          catchError((error) => {
            // Return empty list on error (assemblies might not exist yet)
            return of(
              AssemblyActions.loadAssemblyDataSuccess({
                modelId: action.modelId,
                items: [],
              })
            );
          })
        );
      })
    )
  );

  /**
   * Load work packages from the model (C2F-style)
   */
  loadWorkPackageData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.loadWorkPackageData),
      mergeMap((action) => {
        // Try to load work packages from the viewer/model
        return from(this.loadWorkPackagesFromModel(action.modelId)).pipe(
          map((items) =>
            AssemblyActions.loadWorkPackageDataSuccess({
              modelId: action.modelId,
              items,
            })
          ),
          catchError((error) => {
            // Return empty list on error (work packages might not exist yet)
            return of(
              AssemblyActions.loadWorkPackageDataSuccess({
                modelId: action.modelId,
                items: [],
              })
            );
          })
        );
      })
    )
  );

  /**
   * Load assemblies from the model.
   *
   * Primary approach: Check if pre-existing spools were detected from element-level
   * "Spool Tag" properties. In iframe mode, the viewer-3d component requests the
   * connectivity index from the iframe and feeds the raw entity data to
   * ConnectedElementSelectionService.buildSpoolIndexFromRawData() BEFORE dispatching
   * this action. So by the time we get here, the spool caches are already populated.
   *
   * In non-iframe mode (direct viewer access), we try building the full connectivity
   * index on-demand via buildIndexForCurrentModel().
   *
   * Fallback: Try model-level property sets (FAB_Assembly, FAB_Spool, etc.)
   * via the original ViewerIntegrationService approach.
   */
  private async loadAssembliesFromModel(modelId: string): Promise<IFabItem[]> {
    // Only use pre-existing spool data if it was built for THIS model.
    // The spool cache is global/shared, so stale data from a previously
    // loaded model must not be attributed to a different model.
    if (this.connectedElementSelection.hasDetectedSpools()) {
      const spoolModelId = this.connectedElementSelection.getSpoolIndexModelId();
      const isForThisModel =
        spoolModelId === modelId ||
        spoolModelId === `${modelId}.trb` ||
        modelId === `${spoolModelId}.trb` ||
        spoolModelId.includes(modelId) ||
        modelId.includes(spoolModelId);

      if (isForThisModel) {
        return this.buildAssembliesFromDetectedSpools(modelId);
      }
    }

    // Non-iframe path: try building the connectivity index directly via viewer API
    try {
      const indexBuilt = await this.connectedElementSelection.buildIndexForCurrentModel();
      if (indexBuilt && this.connectedElementSelection.hasDetectedSpools()) {
        return this.buildAssembliesFromDetectedSpools(modelId);
      }
    } catch (error) {
      // Direct index build failed (expected in iframe mode)
    }

    // Fallback: Try model-level property sets (original approach)
    return this.viewerIntegration.loadAssembliesFromModel(modelId);
  }

  /**
   * Convert detected spool data from ConnectedElementSelectionService into IFabItem assemblies.
   * Spools whose entities have no 3D geometry (bounding box) are excluded — they represent
   * non-visual elements like rooms or spaces that would appear as empty assemblies.
   */
  private buildAssembliesFromDetectedSpools(modelId: string): IFabItem[] {
    const detectedSpools = this.connectedElementSelection.getDetectedSpools();
    const assemblies: IFabItem[] = [];
    const usedColors: string[] = [];

    // The viewer stores models with a .trb suffix (e.g. "abc123.trb") and the
    // iframe selection events report elements as "abc123.trb-entityId".
    // The modelId from fab3d:modelLoaded is the ORIGINAL id without .trb.
    // We must use the .trb-suffixed form so that itemIds match the format
    // produced by the iframe selection, enabling selection round-tripping.
    const viewerModelId = modelId.endsWith('.trb') ? modelId : modelId + '.trb';

    for (const [spoolTag, entityIds] of detectedSpools) {
      const entitiesWithGeometry = entityIds.filter((eid) => this.connectedElementSelection.entityHasGeometry(eid));
      if (entitiesWithGeometry.length === 0) {
        continue;
      }

      // Build element IDs matching the iframe selection format: viewerModelId-entityId
      const itemIds = entitiesWithGeometry.map((eid) => `${viewerModelId}-${eid}`);

      // Infer domain from majority vote of element domains
      const domain = this.inferDomainFromEntities(entitiesWithGeometry);

      // Assign a color from the palette
      const color = getNextAssemblyColor(usedColors);
      usedColors.push(color);

      const assembly: IFabItem = {
        fabItemType: 'assembly',
        id: `${modelId}::drawing-spool:${spoolTag}`,
        name: spoolTag,
        domain,
        itemIds,
        assemblyColor: color,
        fabDataAssembly: {
          ready: false,
          assemblyStatus: undefined,
        },
        modelInfo: {
          modelId,
          versionId: '',
          name: modelId,
          isLoaded: true,
        },
      };

      assemblies.push(assembly);
    }

    return assemblies;
  }

  /**
   * Infer domain (Pipe/Duct/Electrical) from a set of entity IDs using majority vote.
   * Uses the domain cache built during connectivity index creation.
   */
  private inferDomainFromEntities(entityIds: number[]): DomainType {
    const domainCounts = new Map<DomainType, number>();

    for (const entityId of entityIds) {
      const domain = this.connectedElementSelection.getCachedDomain(entityId);
      if (domain && domain !== DomainType.None) {
        domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
      }
    }

    let bestDomain = DomainType.Pipe; // Default to Pipe for sanitary piping models
    let bestCount = 0;

    for (const [domain, count] of domainCounts) {
      if (count > bestCount) {
        bestCount = count;
        bestDomain = domain;
      }
    }

    return bestDomain;
  }

  /**
   * Load work packages from the model (C2F-style property sets)
   */
  private async loadWorkPackagesFromModel(modelId: string): Promise<IFabItem[]> {
    return this.viewerIntegration.loadWorkPackagesFromModel(modelId);
  }

  // ============================================
  // GENERATE ASSEMBLY PREVIEW
  // ============================================

  generateAssemblyPreview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.generateAssemblyPreview),
      switchMap((action) =>
        from(this.viewerIntegration.getElementInfosForAssemblyPreview(action.elementIds, action.domain)).pipe(
          map((elements) => {
            const preview = this.assemblyCreationService.generatePreview(elements, action.domain);
            return AssemblyActions.generateAssemblyPreviewSuccess({ preview });
          }),
          catchError((error: unknown) =>
            of(
              AssemblyActions.generateAssemblyPreviewFailure({
                error: error instanceof Error ? error.message : 'Failed to generate preview',
              })
            )
          )
        )
      )
    )
  );

  // ============================================
  // CREATE ASSEMBLY
  // ============================================

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.createAssembly),
      switchMap((action) => {
        try {
          // TODO: Get actual element info and existing assemblys from state
          // For now, use mock data
          const mockElements = action.request.elementIds.map((id, index) => ({
            id: `element-${index}`,
            externalId: id,
            domain: action.request.domain,
            partType: 'straight' as const,
            boundingBox: {
              min: { x: index * 100, y: 0, z: 0 },
              max: { x: index * 100 + 100, y: 100, z: 100 },
            },
            weight: 10,
            connections: [],
          }));

          const result = this.assemblyCreationService.createAssembly(
            action.request,
            [], // TODO: Get existing assemblys from state
            mockElements
          );

          if (result.success && result.assembly) {
            return of(AssemblyActions.createAssemblySuccess({ result }));
          } else {
            return of(
              AssemblyActions.createAssemblyFailure({
                error: result.error || 'Failed to create assembly',
              })
            );
          }
        } catch (error: any) {
          return of(
            AssemblyActions.createAssemblyFailure({
              error: error.message || 'Failed to create assembly',
            })
          );
        }
      })
    )
  );

  // ============================================
  // UPDATE ASSEMBLY
  // ============================================

  updateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.updateAssembly),
      switchMap((action) => {
        try {
          // TODO: Implement actual assembly update API call
          // For now, build a partial update from the request fields.
          // The reducer will merge this onto the existing assembly,
          // so we only include fields that were explicitly provided.
          const requestAssemblyId = action.request.assemblyId;
          const isRevitSpoolAssembly = requestAssemblyId.includes('drawing-spool:');
          const previousId = isRevitSpoolAssembly ? requestAssemblyId : undefined;
          const resolvedId = isRevitSpoolAssembly ? FabItemHelper.generateId() : requestAssemblyId;

          const updates: Partial<IFabItem> & { id: string } = {
            id: resolvedId,
          };

          if (action.request.name !== undefined) {
            updates.name = action.request.name;
          }
          if (action.request.elementIds !== undefined) {
            updates.itemIds = action.request.elementIds;
          }
          if (action.request.color !== undefined) {
            updates.assemblyColor = action.request.color;
          }

          return of(
            AssemblyActions.updateAssemblySuccess({
              assembly: updates as IFabItem,
              ...(previousId ? { previousId } : {}),
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.updateAssemblyFailure({
              error: error.message || 'Failed to update assembly',
            })
          );
        }
      })
    )
  );

  // ============================================
  // UPDATE ASSEMBLY STATUS
  // ============================================

  updateAssemblyStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.updateAssemblyStatus),
      switchMap((action) => {
        try {
          // TODO: Implement actual status update API call
          return of(
            AssemblyActions.updateAssemblyStatusSuccess({
              assemblyId: action.assemblyId,
              status: action.status,
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.updateAssemblyStatusFailure({
              error: error.message || 'Failed to update assembly status',
            })
          );
        }
      })
    )
  );

  // ============================================
  // DELETE ASSEMBLY
  // ============================================

  deleteAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.deleteAssembly),
      switchMap((action) => {
        try {
          // TODO: Implement actual delete API call
          return of(AssemblyActions.deleteAssemblySuccess({ assemblyId: action.assemblyId }));
        } catch (error: any) {
          return of(
            AssemblyActions.deleteAssemblyFailure({
              error: error.message || 'Failed to delete assembly',
            })
          );
        }
      })
    )
  );

  // ============================================
  // GET SUGGESTED ASSEMBLIES
  // ============================================

  getSuggestedAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.getSuggestedAssemblies),
      switchMap((action) => {
        try {
          // TODO: Get actual element info from viewer
          // For now, return empty suggestions
          const mockElements: any[] = [];

          const suggestions = this.assemblyCreationService.generateSuggestions(
            mockElements,
            action.domain,
            [] // TODO: Get existing assemblies from state
          );

          return of(AssemblyActions.getSuggestedAssembliesSuccess({ suggestions }));
        } catch (error: any) {
          return of(
            AssemblyActions.getSuggestedAssembliesFailure({
              error: error.message || 'Failed to generate suggestions',
            })
          );
        }
      })
    )
  );

  // ============================================
  // GENERATE ASSEMBLY NAME
  // ============================================

  generateAssemblyName$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.generateAssemblyName),
      switchMap((action) => {
        try {
          // TODO: Get existing assemblys from state
          const name = this.assemblyCreationService.generateSequentialName(
            action.domain,
            [], // TODO: Get existing assemblys from state
            action.path
          );

          return of(AssemblyActions.generateAssemblyNameSuccess({ name }));
        } catch (error: any) {
          // Silent fail - not critical
          return of(
            AssemblyActions.generateAssemblyNameSuccess({
              name: this.assemblyCreationService.generateAssemblyName(action.domain, 0),
            })
          );
        }
      })
    )
  );

  // ============================================
  // ASSIGN ASSEMBLY TO WORK PACKAGE
  // ============================================

  assignAssemblyToWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.assignAssemblyToWorkPackage),
      mergeMap((action) => {
        try {
          // TODO: Implement actual API call
          return of(
            AssemblyActions.assignAssemblyToWorkPackageSuccess({
              assemblyId: action.assemblyId,
              workPackageId: action.workPackageId,
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.assignAssemblyToWorkPackageFailure({
              error: error.message || 'Failed to assign to work package',
            })
          );
        }
      })
    )
  );

  // ============================================
  // REMOVE ASSEMBLY FROM WORK PACKAGE
  // ============================================

  removeAssemblyFromWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.removeAssemblyFromWorkPackage),
      mergeMap((action) => {
        try {
          // TODO: Implement actual API call
          return of(
            AssemblyActions.removeAssemblyFromWorkPackageSuccess({
              assemblyId: action.assemblyId,
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.removeAssemblyFromWorkPackageFailure({
              error: error.message || 'Failed to remove from work package',
            })
          );
        }
      })
    )
  );

  // ============================================
  // WORK PACKAGE CRUD
  // ============================================

  createWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.createWorkPackage),
      switchMap((action) => {
        try {
          const wp: IFabItem = {
            fabItemType: 'wp',
            id: `wp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: action.request.name,
            startDate: action.request.startDate,
            deliveryDate: action.request.endDate,
            workPackageColor: action.request.color,
            description: action.request.description,
            fabDataWorkPackage: { status: action.request.status ?? 'Draft' },
            tags: action.request.tags ?? [],
            materials: action.request.materials ?? [],
            children: [],
            createdDate: new Date(),
          };

          return of(AssemblyActions.createWorkPackageSuccess({ workPackage: wp }));
        } catch (error: any) {
          return of(
            AssemblyActions.createWorkPackageFailure({
              error: error.message || 'Failed to create work package',
            })
          );
        }
      })
    )
  );

  updateWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.updateWorkPackage),
      switchMap((action) => {
        try {
          // Build a partial update object
          const updates: Partial<IFabItem> & { id: string } = {
            id: action.request.workPackageId,
          };
          if (action.request.name !== undefined) updates.name = action.request.name;
          if (action.request.startDate !== undefined) updates.startDate = action.request.startDate;
          if (action.request.endDate !== undefined) updates.deliveryDate = action.request.endDate;
          if (action.request.color !== undefined) updates.workPackageColor = action.request.color;
          if (action.request.description !== undefined) updates.description = action.request.description;
          if (action.request.tags !== undefined) updates.tags = action.request.tags;
          if (action.request.materials !== undefined) updates.materials = action.request.materials;

          return of(AssemblyActions.updateWorkPackageSuccess({ workPackage: updates as IFabItem }));
        } catch (error: any) {
          return of(
            AssemblyActions.updateWorkPackageFailure({
              error: error.message || 'Failed to update work package',
            })
          );
        }
      })
    )
  );

  deleteWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.deleteWorkPackage),
      switchMap((action) => {
        try {
          // TODO: Implement actual API call
          return of(AssemblyActions.deleteWorkPackageSuccess({ workPackageId: action.workPackageId }));
        } catch (error: any) {
          return of(
            AssemblyActions.deleteWorkPackageFailure({
              error: error.message || 'Failed to delete work package',
            })
          );
        }
      })
    )
  );

  createWorkPackageGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.createWorkPackageGroup),
      mergeMap((action) => {
        try {
          const groupId = `wpg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          const group: IFabItem = {
            fabItemType: 'group',
            id: groupId,
            name: action.name,
            workPackageId: action.workPackageId,
            children: [],
          };
          return of(
            AssemblyActions.createWorkPackageGroupSuccess({
              workPackageId: action.workPackageId,
              group,
              assemblyIds: action.assemblyIds,
              elementIds: action.elementIds,
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.createWorkPackageGroupFailure({
              error: error.message || 'Failed to create work package group',
            })
          );
        }
      })
    )
  );

  updateWorkPackageGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.updateWorkPackageGroup),
      mergeMap((action) => {
        try {
          return of(AssemblyActions.updateWorkPackageGroupSuccess(action));
        } catch (error: any) {
          return of(
            AssemblyActions.updateWorkPackageGroupFailure({
              error: error.message || 'Failed to update work package group',
            })
          );
        }
      })
    )
  );

  deleteWorkPackageGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.deleteWorkPackageGroup),
      mergeMap((action) => {
        try {
          return of(AssemblyActions.deleteWorkPackageGroupSuccess(action));
        } catch (error: any) {
          return of(
            AssemblyActions.deleteWorkPackageGroupFailure({
              error: error.message || 'Failed to delete work package group',
            })
          );
        }
      })
    )
  );

  // ============================================
  // LOOSE PARTS
  // ============================================

  addLoosePartsToWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.addLoosePartsToWorkPackage),
      mergeMap((action) => {
        try {
          return of(
            AssemblyActions.addLoosePartsToWorkPackageSuccess({
              workPackageId: action.workPackageId,
              elementIds: action.elementIds,
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.addLoosePartsToWorkPackageFailure({
              error: error.message || 'Failed to add loose parts',
            })
          );
        }
      })
    )
  );

  removeLoosePartsFromWorkPackage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.removeLoosePartsFromWorkPackage),
      mergeMap((action) => {
        try {
          return of(
            AssemblyActions.removeLoosePartsFromWorkPackageSuccess({
              workPackageId: action.workPackageId,
              elementIds: action.elementIds,
            })
          );
        } catch (error: any) {
          return of(
            AssemblyActions.removeLoosePartsFromWorkPackageFailure({
              error: error.message || 'Failed to remove loose parts',
            })
          );
        }
      })
    )
  );

  // ============================================
  // LOGGING (for debugging)
  // ============================================

  logErrors$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          AssemblyActions.loadAssemblyDataFailure,
          AssemblyActions.createAssemblyFailure,
          AssemblyActions.updateAssemblyFailure,
          AssemblyActions.deleteAssemblyFailure,
          AssemblyActions.generateAssemblyPreviewFailure,
          AssemblyActions.getSuggestedAssembliesFailure,
          AssemblyActions.createWorkPackageFailure,
          AssemblyActions.updateWorkPackageFailure,
          AssemblyActions.deleteWorkPackageFailure,
          AssemblyActions.addLoosePartsToWorkPackageFailure,
          AssemblyActions.removeLoosePartsFromWorkPackageFailure,
          AssemblyActions.createWorkPackageGroupFailure,
          AssemblyActions.updateWorkPackageGroupFailure,
          AssemblyActions.deleteWorkPackageGroupFailure
        ),
        tap((action) => {
          console.error('❌ Assembly operation failed:', action.error);
        })
      ),
    { dispatch: false }
  );
}
