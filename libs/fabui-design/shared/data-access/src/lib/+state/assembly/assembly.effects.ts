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
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { AssemblyCreationService } from '../../services/assembly/assembly-creation.service';
import { RunBuilderService } from '../../services/assembly/run-builder.service';
import { ViewerIntegrationService } from '../../services/assembly/viewer-integration.service';
import { IFabItem } from '../../models/assembly.model';
import * as AssemblyActions from './assembly.actions';

@Injectable()
export class AssemblyEffects {
  private actions$ = inject(Actions);
  private assemblyCreationService = inject(AssemblyCreationService);
  private runBuilderService = inject(RunBuilderService);
  private viewerIntegration = inject(ViewerIntegrationService);

  // ============================================
  // LOAD ASSEMBLY DATA
  // ============================================

  loadAssemblyData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyActions.loadAssemblyData),
      switchMap((action) => {
        // Try to load assemblies from the viewer/model
        return from(this.loadAssembliesFromModel(action.modelId)).pipe(
          map((items) =>
            AssemblyActions.loadAssemblyDataSuccess({
              modelId: action.modelId,
              items,
            })
          ),
          catchError((error) => {
            console.warn('⚠️ Failed to load assemblies from model, returning empty list:', error);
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
      switchMap((action) => {
        // Try to load work packages from the viewer/model
        return from(this.loadWorkPackagesFromModel(action.modelId)).pipe(
          map((items) =>
            AssemblyActions.loadWorkPackageDataSuccess({
              modelId: action.modelId,
              items,
            })
          ),
          catchError((error) => {
            console.warn('⚠️ Failed to load work packages from model, returning empty list:', error);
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
   * Load assemblies from the model (property sets or viewer API)
   */
  private async loadAssembliesFromModel(modelId: string): Promise<IFabItem[]> {
    return this.viewerIntegration.loadAssembliesFromModel(modelId);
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
      switchMap((action) => {
        try {
          // TODO: Get actual element info from viewer
          // For now, create mock element info
          const mockElements = action.elementIds.map((id, index) => ({
            id: `element-${index}`,
            externalId: id,
            domain: action.domain,
            partType: 'straight' as const,
            boundingBox: {
              min: { x: index * 100, y: 0, z: 0 },
              max: { x: index * 100 + 100, y: 100, z: 100 },
            },
            weight: 10,
            connections: [],
          }));

          const preview = this.assemblyCreationService.generatePreview(
            mockElements,
            action.domain
          );

          return of(AssemblyActions.generateAssemblyPreviewSuccess({ preview }));
        } catch (error: any) {
          return of(
            AssemblyActions.generateAssemblyPreviewFailure({
              error: error.message || 'Failed to generate preview',
            })
          );
        }
      })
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
          const updates: Partial<IFabItem> & { id: string } = {
            id: action.request.assemblyId,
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

          return of(AssemblyActions.updateAssemblySuccess({ assembly: updates as IFabItem }));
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
          return of(
            AssemblyActions.deleteAssemblySuccess({ assemblyId: action.assemblyId })
          );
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
              name: this.assemblyCreationService.generateAssemblyName(
                action.domain,
                0
              ),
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
      switchMap((action) => {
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
  // LOGGING (for debugging)
  // ============================================

  logAssemblyCreated$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssemblyActions.createAssemblySuccess),
        tap((action) => {
          console.log('✅ Assembly created successfully:', action.result.assemblyId);
        })
      ),
    { dispatch: false }
  );

  logAssemblyDeleted$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssemblyActions.deleteAssemblySuccess),
        tap((action) => {
          console.log('🗑️ Assembly deleted:', action.assemblyId);
        })
      ),
    { dispatch: false }
  );

  logErrors$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          AssemblyActions.loadAssemblyDataFailure,
          AssemblyActions.createAssemblyFailure,
          AssemblyActions.updateAssemblyFailure,
          AssemblyActions.deleteAssemblyFailure,
          AssemblyActions.generateAssemblyPreviewFailure,
          AssemblyActions.getSuggestedAssembliesFailure
        ),
        tap((action) => {
          console.error('❌ Assembly operation failed:', action.error);
        })
      ),
    { dispatch: false }
  );
}

