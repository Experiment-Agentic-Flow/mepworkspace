/**
 * Assembly Facade Service
 *
 * Provides a clean API for components to interact with assembly state.
 * Following Mike Warden's Facade pattern for NgRx state management.
 */

import { Injectable, inject, signal } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import { Observable, map, take } from 'rxjs';
import {
  DomainType,
  IFabItem,
  AssemblyCreateRequest,
  AssemblyCreateResult,
  AssemblyPreview,
  AssemblyStatusType,
  AssemblySuggestion,
  AssemblyUpdateRequest,
  WorkPackageCreateRequest,
  WorkPackageUpdateRequest,
  WorkPackageGroupUpdateRequest,
} from '../../models/assembly.model';
import * as AssemblyActions from './assembly.actions';
import { assemblyQuery } from './assembly.selectors';
import { ViewerStateMachineService } from '../../services/viewer/viewer-state-machine.service';
import {
  finalizeModelWpSeedForPanel,
  resolveModelWpSeed,
} from '../../mock-data/model-work-packages.mock';

@Injectable({ providedIn: 'root' })
export class AssemblyFacade {
  // ============================================
  // OBSERVABLES (from store)
  // ============================================

  // Data
  public readonly modelItems$: Observable<IFabItem[]>;
  public readonly allAssemblies$: Observable<IFabItem[]>;
  public readonly activeAssembly$: Observable<IFabItem | null>;
  public readonly assemblyCount$: Observable<number>;
  public readonly allWorkPackages$: Observable<IFabItem[]>;
  public readonly workPackageLoading$: Observable<boolean>;
  public readonly workPackageError$: Observable<string | null>;

  // Selection
  public readonly selectedElementIds$: Observable<string[]>;
  public readonly hasSelectedElements$: Observable<boolean>;
  public readonly selectedElementCount$: Observable<number>;

  // Preview
  public readonly currentPreview$: Observable<AssemblyPreview | null>;
  public readonly previewLoading$: Observable<boolean>;

  // Suggestions
  public readonly suggestions$: Observable<AssemblySuggestion[]>;
  public readonly suggestionsLoading$: Observable<boolean>;

  // UI State
  public readonly viewMode$: Observable<AssemblyActions.AssemblyViewMode>;
  public readonly panelType$: Observable<AssemblyActions.AssemblyPanelType>;
  public readonly pendingAssemblyName$: Observable<string>;

  // Visualization
  public readonly highlightedAssemblyId$: Observable<string | null>;
  public readonly highlightColor$: Observable<string | null>;
  public readonly isolatedAssemblyId$: Observable<string | null>;

  // Loading & Errors
  public readonly loading$: Observable<boolean>;
  public readonly error$: Observable<string | null>;
  public readonly fabricationDataInitialized$: Observable<boolean>;

  // Derived
  public readonly canCreateAssembly$: Observable<boolean>;
  public readonly assemblyStatusCounts$: Observable<Record<AssemblyStatusType, number>>;
  public readonly usedAssemblyColors$: Observable<string[]>;
  public readonly usedWorkPackageColors$: Observable<string[]>;
  public readonly allLoosePartElementIds$: Observable<string[]>;
  public readonly loosePartToWorkPackageMap$: Observable<Record<string, string>>;

  // ============================================
  // ACTION STREAMS (for component subscriptions)
  // ============================================

  public readonly createAssemblySuccess$: Observable<{ result: AssemblyCreateResult }>;
  public readonly createAssemblyFailure$: Observable<{ error: string }>;
  public readonly updateAssemblySuccess$: Observable<{ assembly: IFabItem; previousId?: string }>;
  public readonly updateAssemblyFailure$: Observable<{ error: string }>;
  public readonly deleteAssemblySuccess$: Observable<{ assemblyId: string }>;
  public readonly createWorkPackageSuccess$: Observable<{ workPackage: IFabItem }>;
  public readonly createWorkPackageFailure$: Observable<{ error: string }>;
  public readonly updateWorkPackageSuccess$: Observable<{ workPackage: IFabItem }>;
  public readonly deleteWorkPackageSuccess$: Observable<{ workPackageId: string }>;
  public readonly assignAssemblyToWorkPackageSuccess$: Observable<{ assemblyId: string; workPackageId: string }>;

  // ============================================
  // LOCAL SIGNALS (for UI state not in store)
  // ============================================

  public readonly isCreatingMode = signal<boolean>(false);
  public readonly isEditingMode = signal<boolean>(false);
  public readonly showDimensions = signal<boolean>(true);
  public readonly showPieceNumbers = signal<boolean>(true);

  /** Viewer state machine — the single source of truth for viewer mode. */
  public readonly viewerStateMachine = inject(ViewerStateMachineService);

  constructor(
    private store: Store,
    private actions$: Actions
  ) {
    // Initialize observables from selectors
    this.modelItems$ = this.store.pipe(select(assemblyQuery.selectModelItems));
    this.allAssemblies$ = this.store.pipe(select(assemblyQuery.selectAllAssemblies));
    this.allWorkPackages$ = this.store.pipe(select(assemblyQuery.selectAllWorkPackages));
    this.workPackageLoading$ = this.store.pipe(select(assemblyQuery.selectWorkPackageLoading));
    this.workPackageError$ = this.store.pipe(select(assemblyQuery.selectWorkPackageError));
    this.activeAssembly$ = this.store.pipe(select(assemblyQuery.selectActiveAssembly));
    this.assemblyCount$ = this.store.pipe(select(assemblyQuery.selectAssemblyCount));

    this.selectedElementIds$ = this.store.pipe(select(assemblyQuery.selectSelectedElementIds));
    this.hasSelectedElements$ = this.store.pipe(select(assemblyQuery.selectHasSelectedElements));
    this.selectedElementCount$ = this.store.pipe(select(assemblyQuery.selectSelectedElementCount));

    this.currentPreview$ = this.store.pipe(select(assemblyQuery.selectCurrentPreview));
    this.previewLoading$ = this.store.pipe(select(assemblyQuery.selectPreviewLoading));

    this.suggestions$ = this.store.pipe(select(assemblyQuery.selectSuggestions));
    this.suggestionsLoading$ = this.store.pipe(select(assemblyQuery.selectSuggestionsLoading));

    this.viewMode$ = this.store.pipe(select(assemblyQuery.selectViewMode));
    this.panelType$ = this.store.pipe(select(assemblyQuery.selectPanelType));
    this.pendingAssemblyName$ = this.store.pipe(select(assemblyQuery.selectPendingAssemblyName));

    this.highlightedAssemblyId$ = this.store.pipe(select(assemblyQuery.selectHighlightedAssemblyId));
    this.highlightColor$ = this.store.pipe(select(assemblyQuery.selectHighlightColor));
    this.isolatedAssemblyId$ = this.store.pipe(select(assemblyQuery.selectIsolatedAssemblyId));

    this.loading$ = this.store.pipe(select(assemblyQuery.selectLoading));
    this.error$ = this.store.pipe(select(assemblyQuery.selectError));
    this.fabricationDataInitialized$ = this.store.pipe(select(assemblyQuery.selectFabricationDataInitialized));

    this.canCreateAssembly$ = this.store.pipe(select(assemblyQuery.selectCanCreateAssembly));
    this.assemblyStatusCounts$ = this.store.pipe(select(assemblyQuery.selectAssemblyStatusCounts));
    this.usedAssemblyColors$ = this.store.pipe(select(assemblyQuery.selectUsedAssemblyColors));
    this.usedWorkPackageColors$ = this.store.pipe(select(assemblyQuery.selectUsedWorkPackageColors));
    this.allLoosePartElementIds$ = this.store.pipe(select(assemblyQuery.selectAllLoosePartElementIds));
    this.loosePartToWorkPackageMap$ = this.store.pipe(select(assemblyQuery.selectLoosePartToWorkPackageMap));

    // Action streams
    this.createAssemblySuccess$ = this.actions$.pipe(ofType(AssemblyActions.createAssemblySuccess));
    this.createAssemblyFailure$ = this.actions$.pipe(ofType(AssemblyActions.createAssemblyFailure));
    this.updateAssemblySuccess$ = this.actions$.pipe(ofType(AssemblyActions.updateAssemblySuccess));
    this.updateAssemblyFailure$ = this.actions$.pipe(ofType(AssemblyActions.updateAssemblyFailure));
    this.deleteAssemblySuccess$ = this.actions$.pipe(ofType(AssemblyActions.deleteAssemblySuccess));
    this.createWorkPackageSuccess$ = this.actions$.pipe(ofType(AssemblyActions.createWorkPackageSuccess));
    this.createWorkPackageFailure$ = this.actions$.pipe(ofType(AssemblyActions.createWorkPackageFailure));
    this.updateWorkPackageSuccess$ = this.actions$.pipe(ofType(AssemblyActions.updateWorkPackageSuccess));
    this.deleteWorkPackageSuccess$ = this.actions$.pipe(ofType(AssemblyActions.deleteWorkPackageSuccess));
    this.assignAssemblyToWorkPackageSuccess$ = this.actions$.pipe(
      ofType(AssemblyActions.assignAssemblyToWorkPackageSuccess)
    );
  }

  // ============================================
  // DATA LOADING
  // ============================================

  public loadAssemblyData(modelId: string): void {
    this.store.dispatch(AssemblyActions.loadAssemblyData({ modelId }));
    // Also load work packages for the model
    this.store.dispatch(AssemblyActions.loadWorkPackageData({ modelId }));
  }

  /**
   * Directly set pre-built assembly items for a model, bypassing the effect.
   * Use when assemblies were already built from spool data at the call site
   * to avoid race conditions with the shared spool cache.
   */
  public setAssemblyData(modelId: string, items: IFabItem[]): void {
    this.store.dispatch(AssemblyActions.loadAssemblyDataSuccess({ modelId, items }));
  }

  public loadWorkPackageData(modelId: string): void {
    this.store.dispatch(AssemblyActions.loadWorkPackageData({ modelId }));
  }

  /** Resolves after the next `loadWorkPackageDataSuccess` action (one-shot). */
  public workPackageLoadComplete$(): Observable<void> {
    return this.actions$.pipe(
      ofType(AssemblyActions.loadWorkPackageDataSuccess),
      take(1),
      map(() => undefined),
    );
  }

  /**
   * Merge {@link MODEL_WP_SEED} + session runtime extras into the fabrication store
   * for the given Trimble file id (panel row id). Safe to call after model load effects run.
   */
  public mergeRegistrySeedForModel(
    panelModelId: string,
    fileName?: string,
    trimbleConnectProjectId?: string
  ): void {
    const seed = resolveModelWpSeed(panelModelId, fileName, trimbleConnectProjectId);
    const hydrated = seed ? finalizeModelWpSeedForPanel(seed, panelModelId) : undefined;
    this.store.dispatch(
      AssemblyActions.mergeRegistryFabricationSeed({
        panelModelId,
        workPackages: hydrated?.workPackages ?? [],
        assemblies: hydrated?.assemblies ?? [],
      })
    );
  }

  /**
   * Remove assembly and work package data for a specific model.
   * Called when a single model is unloaded but other models remain.
   */
  public unloadModelData(modelId: string): void {
    this.store.dispatch(AssemblyActions.unloadModelData({ modelId }));
  }

  /**
   * Clear all assembly and work package data from the store.
   * Called when the last model is unloaded and no models remain visible.
   */
  public clearModelData(): void {
    this.store.dispatch(AssemblyActions.clearModelData());
    this.isCreatingMode.set(false);
    this.isEditingMode.set(false);
  }

  // ============================================
  // SELECTION
  // ============================================

  public setSelectedElements(elementIds: string[]): void {
    this.store.dispatch(AssemblyActions.setSelectedElements({ elementIds }));
  }

  public clearSelectedElements(): void {
    this.store.dispatch(AssemblyActions.clearSelectedElements());
  }

  /**
   * Re-key element ids across assemblies, work packages, and the current
   * selection (legacy numeric composites -> GUID composites, §8.3). Driven by
   * the federated viewer's {entityId, guid} selection reports.
   */
  public remapElementIds(aliases: { from: string; to: string }[]): void {
    this.store.dispatch(AssemblyActions.remapElementIds({ aliases }));
  }

  /**
   * Add elements to the current selection (for "Add More" functionality)
   */
  public addToSelection(elementIds: string[]): void {
    this.store.dispatch(AssemblyActions.addToSelection({ elementIds }));
  }

  /**
   * Remove specific elements from the current selection
   */
  public removeFromSelection(elementIds: string[]): void {
    this.store.dispatch(AssemblyActions.removeFromSelection({ elementIds }));
  }

  public setActiveAssembly(assemblyId: string | null): void {
    this.store.dispatch(AssemblyActions.setActiveAssembly({ assemblyId }));
  }

  // ============================================
  // PREVIEW
  // ============================================

  public generateAssemblyPreview(elementIds: string[], modelId: string, domain: DomainType): void {
    this.store.dispatch(AssemblyActions.generateAssemblyPreview({ elementIds, modelId, domain }));
  }

  public clearAssemblyPreview(): void {
    this.store.dispatch(AssemblyActions.clearAssemblyPreview());
  }

  // ============================================
  // ASSEMBLY CRUD
  // ============================================

  public createAssembly(request: AssemblyCreateRequest): void {
    this.store.dispatch(AssemblyActions.createAssembly({ request }));
  }

  public updateAssembly(request: AssemblyUpdateRequest): void {
    this.store.dispatch(AssemblyActions.updateAssembly({ request }));
  }

  public updateAssemblyStatus(assemblyId: string, status: AssemblyStatusType): void {
    this.store.dispatch(AssemblyActions.updateAssemblyStatus({ assemblyId, status }));
  }

  public deleteAssembly(assemblyId: string): void {
    this.store.dispatch(AssemblyActions.deleteAssembly({ assemblyId }));
  }

  // ============================================
  // SUGGESTIONS
  // ============================================

  public getSuggestedAssemblies(modelId: string, domain: DomainType): void {
    this.store.dispatch(AssemblyActions.getSuggestedAssemblies({ modelId, domain }));
  }

  public clearSuggestedAssemblies(): void {
    this.store.dispatch(AssemblyActions.clearSuggestedAssemblies());
  }

  // ============================================
  // VISUALIZATION
  // ============================================

  public highlightAssembly(assemblyId: string, color?: string): void {
    this.store.dispatch(AssemblyActions.highlightAssembly({ assemblyId, color }));
  }

  public clearHighlight(): void {
    this.store.dispatch(AssemblyActions.clearHighlight());
  }

  public isolateAssembly(assemblyId: string): void {
    this.store.dispatch(AssemblyActions.isolateAssembly({ assemblyId }));
  }

  public showAllAssemblies(): void {
    this.store.dispatch(AssemblyActions.showAllAssemblies());
  }

  // ============================================
  // UI STATE
  // ============================================

  /** @deprecated Use viewerStateMachine transitions instead. */
  public setViewMode(mode: AssemblyActions.AssemblyViewMode): void {
    this.store.dispatch(AssemblyActions.setAssemblyViewMode({ mode }));
  }

  public setPanelType(panelType: AssemblyActions.AssemblyPanelType): void {
    this.store.dispatch(AssemblyActions.setAssemblyPanelType({ panelType }));
  }

  public setAssemblyName(name: string): void {
    this.store.dispatch(AssemblyActions.setAssemblyName({ name }));
  }

  public generateAssemblyName(modelId: string, domain: DomainType, path: string[]): void {
    this.store.dispatch(AssemblyActions.generateAssemblyName({ modelId, domain, path }));
  }

  // ============================================
  // WORK PACKAGE
  // ============================================

  public assignAssemblyToWorkPackage(assemblyId: string, workPackageId: string): void {
    this.store.dispatch(AssemblyActions.assignAssemblyToWorkPackage({ assemblyId, workPackageId }));
  }

  public removeAssemblyFromWorkPackage(assemblyId: string): void {
    this.store.dispatch(AssemblyActions.removeAssemblyFromWorkPackage({ assemblyId }));
  }

  public createWorkPackage(request: WorkPackageCreateRequest): void {
    this.store.dispatch(AssemblyActions.createWorkPackage({ request }));
  }

  /**
   * Silently add a fully-formed work package to the store.
   * Unlike createWorkPackage, this does NOT trigger createWorkPackageSuccess$
   * subscriptions, avoiding viewer cleanup side effects during the
   * "Create + Add 3D" flow.
   */
  public importExternalWorkPackage(wp: IFabItem): void {
    this.store.dispatch(AssemblyActions.importExternalWorkPackage({ workPackage: wp }));
  }

  public updateWorkPackage(request: WorkPackageUpdateRequest): void {
    this.store.dispatch(AssemblyActions.updateWorkPackage({ request }));
  }

  public deleteWorkPackage(workPackageId: string): void {
    this.store.dispatch(AssemblyActions.deleteWorkPackage({ workPackageId }));
  }

  public addLoosePartsToWorkPackage(workPackageId: string, elementIds: string[]): void {
    this.store.dispatch(AssemblyActions.addLoosePartsToWorkPackage({ workPackageId, elementIds }));
  }

  public removeLoosePartsFromWorkPackage(workPackageId: string, elementIds: string[]): void {
    this.store.dispatch(AssemblyActions.removeLoosePartsFromWorkPackage({ workPackageId, elementIds }));
  }

  public createWorkPackageGroup(
    workPackageId: string,
    name: string,
    assemblyIds: string[],
    elementIds: string[]
  ): void {
    this.store.dispatch(
      AssemblyActions.createWorkPackageGroup({ workPackageId, name, assemblyIds, elementIds })
    );
  }

  public updateWorkPackageGroup(request: WorkPackageGroupUpdateRequest): void {
    this.store.dispatch(AssemblyActions.updateWorkPackageGroup(request));
  }

  public deleteWorkPackageGroup(workPackageId: string, groupId: string): void {
    this.store.dispatch(AssemblyActions.deleteWorkPackageGroup({ workPackageId, groupId }));
  }

  // ============================================
  // LOCAL SIGNAL SETTERS
  // ============================================

  public setCreatingMode(creating: boolean): void {
    this.isCreatingMode.set(creating);
    if (creating) {
      this.isEditingMode.set(false);
    }
  }

  public setEditingMode(editing: boolean): void {
    this.isEditingMode.set(editing);
    if (editing) {
      this.isCreatingMode.set(false);
    }
  }

  public setShowDimensions(show: boolean): void {
    this.showDimensions.set(show);
  }

  public setShowPieceNumbers(show: boolean): void {
    this.showPieceNumbers.set(show);
  }

  // ============================================
  // CONVENIENCE METHODS
  // ============================================

  /**
   * Start the assembly creation workflow
   */
  public startAssemblyCreation(): void {
    this.setCreatingMode(true);
    this.setPanelType('create');
  }

  /**
   * Cancel assembly creation and reset state
   */
  public cancelAssemblyCreation(): void {
    this.setCreatingMode(false);
    this.clearSelectedElements();
    this.clearAssemblyPreview();
    this.setPanelType('none');
  }

  /**
   * Start editing a assembly
   */
  public startAssemblyEdit(assemblyId: string): void {
    this.setActiveAssembly(assemblyId);
    this.setEditingMode(true);
    this.setPanelType('edit');
  }

  /**
   * Cancel assembly editing
   */
  public cancelAssemblyEdit(): void {
    this.setEditingMode(false);
    this.setActiveAssembly(null);
    this.setPanelType('none');
  }

  /**
   * Open assembly details panel
   */
  public openAssemblyDetails(assemblyId: string): void {
    this.setActiveAssembly(assemblyId);
    this.setPanelType('details');
  }

  /**
   * Close any open panel
   */
  public closePanel(): void {
    this.setPanelType('none');
    this.setCreatingMode(false);
    this.setEditingMode(false);
  }
}
