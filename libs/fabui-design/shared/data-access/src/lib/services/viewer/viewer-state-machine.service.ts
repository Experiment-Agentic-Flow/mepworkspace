/**
 * Viewer State Machine Service
 *
 * Central state machine governing the 3D viewer's 7 operating modes.
 * All viewer behavior (colorization, selection interception, filtering,
 * transparency) is derived from the current state.
 *
 * Components should use this service's transition methods instead of
 * directly manipulating viewer flags.
 */

import { Injectable, computed, signal } from '@angular/core';
import { Subject } from 'rxjs';
import {
  buildElementIdAliasMap,
  ElementIdAlias,
  remapElementIdArray,
} from '@hcworkspace/fabui-design/shared/util';
import {
  ViewerState,
  ViewerStateContext,
  ViewerStateConfig,
  VIEWER_STATE_CONFIGS,
  VALID_TRANSITIONS,
  SelectionMode,
  BomGroupingMode,
  BreadcrumbItem,
  ColorByMode,
  ModeSettingsOverride,
} from '../../models/viewer-state.model';
import { IFabItem } from '../../models/assembly.model';

const INITIAL_CONTEXT: ViewerStateContext = {
  state: ViewerState.Default,
  focusedWorkPackageId: null,
  focusedAssemblyId: null,
  focusedItemName: null,
  previousUserFilter: null,
  assemblyFocusFromWp: false,
};

@Injectable({ providedIn: 'root' })
export class ViewerStateMachineService {
  // ============================================
  // PRIMARY STATE
  // ============================================

  readonly currentState = signal<ViewerState>(ViewerState.Default);
  readonly context = signal<ViewerStateContext>({ ...INITIAL_CONTEXT });

  /**
   * When true and WorkPackageFocus applies a silent filter, ghost non-focused
   * elements instead of hiding them (3D viewer WP panel inline expansion).
   * The separate Focus page uses false (full hide via applyFilter).
   */
  readonly softFocusMode = signal(false);

  /** Fires after `applyVisualRules` completes so listeners can re-apply overlays (e.g. reference model transparency). */
  readonly visualRulesApplied = new Subject<void>();

  /**
   * While inline assembly creation runs in AssemblyCreation with a focused WP, only these
   * element IDs may be selected (WP boundary). Cleared when exiting creation.
   */
  private assemblyCreationAllowedElementIds = new Set<string>();

  // ============================================
  // COMPUTED DERIVATIONS
  // ============================================

  readonly stateConfig = computed<ViewerStateConfig>(() => VIEWER_STATE_CONFIGS[this.currentState()]);

  readonly colorByMode = computed<ColorByMode>(() => this.stateConfig().colorByMode);

  readonly selectionMode = computed<SelectionMode>(() => this.stateConfig().selectionMode);

  readonly silentFilterActive = computed<boolean>(() => this.stateConfig().silentFilter);

  readonly transparencyRuleActive = computed<boolean>(() => this.stateConfig().transparencyRule);

  readonly showTags = computed<ViewerStateConfig['showTags']>(() => this.stateConfig().showTags);

  readonly autoZoom = computed<boolean>(() => this.stateConfig().autoZoom);

  // ============================================
  // PER-STATE USER OVERRIDES
  // ============================================

  /**
   * Per-state user overrides. When a state has an entry here, the
   * effective* computed signals use the override values instead of
   * the static VIEWER_STATE_CONFIGS defaults.
   */
  readonly modeOverrides = signal<Map<ViewerState, ModeSettingsOverride>>(new Map());

  private static readonly MODE_OVERRIDES_STORAGE_KEY = 'fabui-viewer-mode-overrides-v1';

  constructor() {
    this.hydrateModeOverridesFromStorage();
  }

  /** Effective colorByMode: respects per-state override when present. */
  readonly effectiveColorByMode = computed<ColorByMode>(() => {
    const override = this.modeOverrides().get(this.currentState());
    if (override && !override.colorize) return 'default';
    return this.stateConfig().colorByMode;
  });

  /** Effective selectionMode: respects per-state override when present. */
  readonly effectiveSelectionMode = computed<SelectionMode>(() => {
    const override = this.modeOverrides().get(this.currentState());
    if (override) return override.selectionMode;
    return this.stateConfig().selectionMode;
  });

  /** Effective showTags: respects per-state override when present. */
  readonly effectiveShowTags = computed<ViewerStateConfig['showTags']>(() => {
    const override = this.modeOverrides().get(this.currentState());
    if (override && !override.showTags) return 'off';
    return this.stateConfig().showTags;
  });

  /**
   * Get the override for a specific state, or build the default from static config.
   */
  getModeOverride(state: ViewerState): ModeSettingsOverride {
    const existing = this.modeOverrides().get(state);
    if (existing) return existing;
    const config = VIEWER_STATE_CONFIGS[state];
    return {
      colorize: config.colorByMode !== 'default',
      showTags: config.showTags !== 'off',
      selectionMode: config.selectionMode,
    };
  }

  /**
   * Set or update the override for a specific state.
   */
  setModeOverride(state: ViewerState, override: ModeSettingsOverride): void {
    this.modeOverrides.update((map) => {
      const next = new Map(map);
      next.set(state, override);
      this.persistModeOverridesToStorage(next);
      return next;
    });
  }

  private hydrateModeOverridesFromStorage(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      const raw = localStorage.getItem(ViewerStateMachineService.MODE_OVERRIDES_STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw) as Record<string, ModeSettingsOverride>;
      const next = new Map<ViewerState, ModeSettingsOverride>();
      const validStates = new Set<string>(Object.values(ViewerState));
      for (const key of Object.keys(parsed)) {
        if (validStates.has(key) && parsed[key]) {
          next.set(key as ViewerState, parsed[key]);
        }
      }
      if (next.size > 0) {
        this.modeOverrides.set(next);
      }
    } catch {
      /* ignore corrupt storage */
    }
  }

  private persistModeOverridesToStorage(map: Map<ViewerState, ModeSettingsOverride>): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    try {
      const obj: Record<string, ModeSettingsOverride> = {};
      map.forEach((v, k) => {
        obj[k] = v;
      });
      localStorage.setItem(ViewerStateMachineService.MODE_OVERRIDES_STORAGE_KEY, JSON.stringify(obj));
    } catch {
      /* ignore quota / private mode */
    }
  }

  readonly bomGroupingMode = computed<BomGroupingMode>(() => {
    switch (this.currentState()) {
      case ViewerState.WorkPackageMode:
        return 'byWorkPackage';
      case ViewerState.WorkPackageFocus:
      case ViewerState.AssemblyMode:
      case ViewerState.WorkPackageCreation:
        return 'byAssembly';
      case ViewerState.AssemblyFocus:
        return 'singleAssembly';
      default:
        return 'flat';
    }
  });

  readonly focusedWorkPackageId = computed<string | null>(() => this.context().focusedWorkPackageId);

  readonly focusedAssemblyId = computed<string | null>(() => this.context().focusedAssemblyId);

  /** Whether the viewer is in any "focus" state that requires a breadcrumb exit. */
  readonly isFocusMode = computed<boolean>(() => {
    const s = this.currentState();
    return s === ViewerState.WorkPackageFocus || s === ViewerState.AssemblyFocus;
  });

  /** Display name of the currently focused assembly or work package. */
  readonly focusedItemName = computed<string | null>(() => this.context().focusedItemName);

  /** Whether the viewer is in a "creation" state. */
  readonly isCreationMode = computed<boolean>(() => {
    const s = this.currentState();
    return s === ViewerState.WorkPackageCreation || s === ViewerState.AssemblyCreation;
  });

  /**
   * Whether advanced selection tools (Ctrl+click additive, Tab grow,
   * Shift+click path) are available in the current state.
   * Enabled for assembly flows and for work package create / edit (FAB-328 / FAB-329 parity).
   */
  readonly isAutoSelectionAllowed = computed<boolean>(() => {
    const s = this.currentState();
    return (
      s === ViewerState.Default ||
      s === ViewerState.AssemblyMode ||
      s === ViewerState.AssemblyFocus ||
      s === ViewerState.AssemblyCreation ||
      s === ViewerState.WorkPackageCreation ||
      s === ViewerState.WorkPackageFocus
    );
  });

  /**
   * Tracks which work package a newly created assembly should be auto-assigned to.
   * Set when "Create New Assembly" is clicked inside a focused WP card.
   * Cleared after the first assignment or when creation is cancelled.
   */
  private readonly _pendingAssemblyWpId = signal<string | null>(null);
  readonly pendingAssemblyWpId = computed(() => this._pendingAssemblyWpId());

  setPendingAssemblyWpId(wpId: string | null): void {
    this._pendingAssemblyWpId.set(wpId);
  }

  clearPendingAssemblyWpId(): void {
    this._pendingAssemblyWpId.set(null);
  }

  /**
   * Sub-focus on an assembly within WP Focus mode.
   * When active, the 3D viewer behaves like AssemblyFocus: other assemblies
   * are hidden, selection is part-level, and the viewer zooms to the assembly.
   */
  private readonly _assemblySubFocusId = signal<string | null>(null);
  private readonly _assemblySubFocusName = signal<string | null>(null);
  private readonly _assemblySubFocusGroupId = signal<string | null>(null);
  private readonly _assemblySubFocusGroupName = signal<string | null>(null);
  readonly assemblySubFocusId = computed(() => this._assemblySubFocusId());
  readonly assemblySubFocusName = computed(() => this._assemblySubFocusName());
  /** When the sub-focused assembly belongs to a WP group, breadcrumb shows WP › Group › Assembly. */
  readonly assemblySubFocusGroupId = computed(() => this._assemblySubFocusGroupId());
  readonly assemblySubFocusGroupName = computed(() => this._assemblySubFocusGroupName());

  /** True when assembly sub-focus is active — drives visual rule overrides. */
  readonly isAssemblySubFocusActive = computed(() => this._assemblySubFocusId() !== null);

  setAssemblySubFocus(assemblyId: string, name: string, group?: { id: string; name: string } | null): void {
    this._assemblySubFocusId.set(assemblyId);
    this._assemblySubFocusName.set(name);
    if (group) {
      this._assemblySubFocusGroupId.set(group.id);
      this._assemblySubFocusGroupName.set(group.name);
    } else {
      this._assemblySubFocusGroupId.set(null);
      this._assemblySubFocusGroupName.set(null);
    }
  }

  clearAssemblySubFocus(): void {
    this._assemblySubFocusId.set(null);
    this._assemblySubFocusName.set(null);
    this._assemblySubFocusGroupId.set(null);
    this._assemblySubFocusGroupName.set(null);
  }

  readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
    const state = this.currentState();
    const ctx = this.context();
    const crumbs: BreadcrumbItem[] = [];

    if (state === ViewerState.Default) {
      return crumbs;
    }

    crumbs.push({ label: 'Model', state: ViewerState.Default });

    if (
      state === ViewerState.WorkPackageMode ||
      state === ViewerState.WorkPackageFocus ||
      state === ViewerState.WorkPackageCreation
    ) {
      crumbs.push({ label: 'Work Packages', state: ViewerState.WorkPackageMode });
    }

    if (state === ViewerState.WorkPackageFocus) {
      crumbs.push({
        label: ctx.focusedWorkPackageId ?? 'Work Package',
        state: ViewerState.WorkPackageFocus,
        contextId: ctx.focusedWorkPackageId ?? undefined,
      });
    }

    if (
      state === ViewerState.AssemblyMode ||
      state === ViewerState.AssemblyFocus ||
      state === ViewerState.AssemblyCreation
    ) {
      if (ctx.assemblyFocusFromWp && ctx.focusedWorkPackageId) {
        crumbs.push({ label: 'Work Packages', state: ViewerState.WorkPackageMode });
        crumbs.push({
          label: ctx.focusedWorkPackageId,
          state: ViewerState.WorkPackageFocus,
          contextId: ctx.focusedWorkPackageId,
        });
      } else {
        crumbs.push({ label: 'Assemblies', state: ViewerState.AssemblyMode });
      }
    }

    if (state === ViewerState.AssemblyFocus) {
      crumbs.push({
        label: ctx.focusedAssemblyId ?? 'Assembly',
        state: ViewerState.AssemblyFocus,
        contextId: ctx.focusedAssemblyId ?? undefined,
      });
    }

    if (state === ViewerState.WorkPackageCreation) {
      crumbs.push({ label: 'New Work Package', state: ViewerState.WorkPackageCreation });
    }

    if (state === ViewerState.AssemblyCreation) {
      crumbs.push({ label: 'New Assembly', state: ViewerState.AssemblyCreation });
    }

    return crumbs;
  });

  // ============================================
  // SELECTION & TRANSPARENCY DATA
  // ============================================

  /**
   * Element IDs that are hidden/ghosted during creation modes
   * (elements already assigned to assemblies or WPs).
   */
  private assignedElementIds = new Set<string>();

  /**
   * Element IDs belonging to the currently focused entity.
   * Populated by `applyVisualRules` when entering a focus mode.
   * Used by `interceptSelection` to reject clicks on non-focused elements.
   */
  private focusedElementIdSet = new Set<string>();

  /**
   * Maps an element ID to the full set of element IDs for the assembly
   * it belongs to. Used for selection expansion (assembly-level selection).
   */
  private assemblyExpansionMap = new Map<string, string[]>();

  /**
   * Maps an element ID to the work package ID it belongs to.
   * Used for WP-level selection expansion.
   */
  private wpExpansionMap = new Map<string, string>();

  /**
   * Populate the expansion maps from assembly and work package data.
   * Called when entering a mode that requires selection expansion,
   * or whenever assembly/WP data changes.
   */
  updateExpansionMaps(assemblies: IFabItem[], workPackages: IFabItem[]): void {
    this.assemblyExpansionMap.clear();
    this.wpExpansionMap.clear();

    for (const assembly of assemblies) {
      if (!assembly.itemIds || assembly.itemIds.length === 0) continue;
      for (const eid of assembly.itemIds) {
        this.assemblyExpansionMap.set(eid, assembly.itemIds);
      }
      if (assembly.workPackageId) {
        for (const eid of assembly.itemIds) {
          this.wpExpansionMap.set(eid, assembly.workPackageId);
        }
      }
    }

    for (const wp of workPackages) {
      if (!wp.children) continue;
      const looseContainer = wp.children.find((c) => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        for (const lc of looseContainer.children) {
          if (lc.itemIds) {
            for (const eid of lc.itemIds) {
              this.wpExpansionMap.set(eid, wp.id);
            }
          }
        }
      }
    }
  }

  /**
   * Set the assigned element IDs for transparency rule enforcement.
   * These elements will be ghosted and filtered from selection during creation modes.
   */
  setAssignedElementIds(ids: Set<string>): void {
    this.assignedElementIds = new Set(ids);
  }

  /** Add newly-created assembly elements to the assigned set (Create & Continue). */
  addAssignedElementIds(ids: string[]): void {
    for (const id of ids) {
      this.assignedElementIds.add(id);
    }
  }

  /** Get the current set of assigned (hidden) element IDs. */
  getAssignedElementIds(): ReadonlySet<string> {
    return this.assignedElementIds;
  }

  /**
   * Re-key element ids across the selection-interception structures (assigned
   * set, focus set, expansion maps) - viewer identity migration (FAB-611 §8.3).
   *
   * These structures are SNAPSHOTS taken at mode entry, so the store-level
   * remap (AssemblyFacade.remapElementIds) does not reach them. Called
   * alongside it whenever the federated viewer teaches the host new
   * legacy-numeric -> GUID aliases, so an ALREADY-ACTIVE creation/focus mode
   * keeps filtering the click that carries the GUID identity.
   */
  remapElementIds(aliases: ElementIdAlias[]): void {
    if (aliases.length === 0) return;
    const aliasMap = buildElementIdAliasMap(aliases);

    const remapSet = (set: Set<string>): void => {
      for (const [from, to] of aliasMap) {
        if (set.delete(from)) set.add(to);
      }
    };
    remapSet(this.assignedElementIds);
    remapSet(this.focusedElementIdSet);

    for (const [key, ids] of [...this.assemblyExpansionMap]) {
      const nextIds = remapElementIdArray(ids, aliasMap);
      const nextKey = aliasMap.get(key);
      if (nextKey !== undefined) this.assemblyExpansionMap.delete(key);
      this.assemblyExpansionMap.set(nextKey ?? key, nextIds);
    }
    for (const [key, wpId] of [...this.wpExpansionMap]) {
      const nextKey = aliasMap.get(key);
      if (nextKey !== undefined) {
        this.wpExpansionMap.delete(key);
        this.wpExpansionMap.set(nextKey, wpId);
      }
    }
  }

  /**
   * Intercept a raw viewer selection and transform it based on the current state.
   *
   * - In creation modes, filters out assigned element IDs.
   * - In assembly-level modes, expands selection to full assemblies.
   * - In WP mode, expands selection to full work packages.
   *
   * @returns The transformed element IDs.
   */
  interceptSelection(rawElementIds: string[]): string[] {
    if (rawElementIds.length === 0) return rawElementIds;

    // During assembly sub-focus, use part-level selection like AssemblyFocus
    const subFocusActive = this.isAssemblySubFocusActive() && this.currentState() === ViewerState.WorkPackageFocus;
    const mode: SelectionMode = subFocusActive ? 'part' : this.effectiveSelectionMode();

    let filtered = rawElementIds;

    // In focus modes, only allow selection of elements belonging to the focused entity
    if (this.silentFilterActive() && this.focusedElementIdSet.size > 0) {
      filtered = filtered.filter((id) => this.focusedElementIdSet.has(id));
      if (filtered.length === 0) return filtered;
    }

    // Filter out already-assigned elements (ghosted/transparent).
    // Applies whenever assignedElementIds is populated, regardless of state,
    // so Focus page creation (which stays in WorkPackageFocus) also benefits.
    if (this.assignedElementIds.size > 0) {
      filtered = filtered.filter((id) => !this.assignedElementIds.has(id));
    }

    if (filtered.length === 0) return filtered;

    // Inline assembly creation: stay within the focused WP element pool (AssemblyCreation has no silentFilter).
    if (this.currentState() === ViewerState.AssemblyCreation && this.assemblyCreationAllowedElementIds.size > 0) {
      filtered = filtered.filter((id) => this.assemblyCreationAllowedElementIds.has(id));
      if (filtered.length === 0) return filtered;
    }

    switch (mode) {
      case 'assembly':
        return this.expandToAssemblies(filtered);
      case 'workPackage':
        return this.expandToWorkPackages(filtered);
      case 'part':
      default:
        return filtered;
    }
  }

  /**
   * Get all element IDs belonging to the focused entity.
   * Used by the silent filter to determine which elements to show.
   */
  getFocusedElementIds(assemblies: IFabItem[], workPackages: IFabItem[]): string[] | null {
    const state = this.currentState();
    const ctx = this.context();

    // Assembly sub-focus within WP Focus: narrow to just that assembly
    if (state === ViewerState.WorkPackageFocus && this._assemblySubFocusId()) {
      const assembly = assemblies.find((a) => a.id === this._assemblySubFocusId());
      return assembly?.itemIds ?? null;
    }

    if (
      (state === ViewerState.WorkPackageFocus || state === ViewerState.AssemblyCreation) &&
      ctx.focusedWorkPackageId
    ) {
      const elementIds: string[] = [];
      for (const assembly of assemblies) {
        if (assembly.workPackageId === ctx.focusedWorkPackageId && assembly.itemIds) {
          elementIds.push(...assembly.itemIds);
        }
      }
      const wp = workPackages.find((w) => w.id === ctx.focusedWorkPackageId);
      if (wp?.children) {
        const pushLooseIds = (looseContainer: IFabItem | undefined) => {
          if (!looseContainer?.children) return;
          for (const lc of looseContainer.children) {
            if (lc.itemIds) elementIds.push(...lc.itemIds);
          }
        };
        for (const ch of wp.children) {
          if (ch.fabItemType === 'loose') {
            pushLooseIds(ch);
          } else if (ch.fabItemType === 'group') {
            pushLooseIds(ch.children?.find((c) => c.fabItemType === 'loose'));
          }
        }
      }
      return elementIds;
    }

    if (state === ViewerState.AssemblyFocus && ctx.focusedAssemblyId) {
      const assembly = assemblies.find((a) => a.id === ctx.focusedAssemblyId);
      return assembly?.itemIds ?? null;
    }

    return null;
  }

  /**
   * Loose-part element IDs for the focused work package (from the loose container's `lc` children).
   * Used when coloring by assemblies in WP Focus so loose parts get a dedicated color instead of ghosting.
   */
  private getLoosePartIdsForFocusedWp(workPackages: IFabItem[]): string[] {
    const wpId = this.context().focusedWorkPackageId;
    if (!wpId) return [];
    const wp = workPackages.find((w) => w.id === wpId);
    const ids: string[] = [];
    if (wp?.children) {
      const collect = (looseContainer: IFabItem | undefined) => {
        if (!looseContainer?.children) return;
        for (const lc of looseContainer.children) {
          if (lc.itemIds) ids.push(...lc.itemIds);
        }
      };
      for (const ch of wp.children) {
        if (ch.fabItemType === 'loose') {
          collect(ch);
        } else if (ch.fabItemType === 'group') {
          collect(ch.children?.find((c) => c.fabItemType === 'loose'));
        }
      }
    }
    return ids;
  }

  /**
   * Collect every element ID we know about from assembly and work-package data.
   * Used as a fallback when the viewer can't enumerate its own entities
   * (e.g. before the federated model has finished indexing, when
   * `getAvailableElementIds` returns []).
   */
  private collectKnownElementIds(assemblies: IFabItem[], workPackages: IFabItem[]): string[] {
    const ids = new Set<string>();
    for (const a of assemblies) {
      if (a.itemIds) {
        for (const id of a.itemIds) ids.add(id);
      }
    }
    for (const wp of workPackages) {
      if (wp.itemIds) {
        for (const id of wp.itemIds) ids.add(id);
      }
      if (wp.children) {
        for (const child of wp.children) {
          if (child.itemIds) {
            for (const id of child.itemIds) ids.add(id);
          }
          if (child.children) {
            for (const gc of child.children) {
              if (gc.itemIds) {
                for (const id of gc.itemIds) ids.add(id);
              }
            }
          }
        }
      }
    }
    return Array.from(ids);
  }

  private expandToAssemblies(elementIds: string[]): string[] {
    if (this.assemblyExpansionMap.size === 0) return elementIds;

    const result = new Set(elementIds);
    let expanded = false;
    for (const eid of elementIds) {
      const assemblyItemIds = this.assemblyExpansionMap.get(eid);
      if (assemblyItemIds) {
        for (const aid of assemblyItemIds) {
          if (!result.has(aid)) {
            result.add(aid);
            expanded = true;
          }
        }
      }
    }
    return expanded ? [...result] : elementIds;
  }

  private expandToWorkPackages(elementIds: string[]): string[] {
    if (this.wpExpansionMap.size === 0) return elementIds;

    const wpIds = new Set<string>();
    for (const eid of elementIds) {
      const wpId = this.wpExpansionMap.get(eid);
      if (wpId) wpIds.add(wpId);
    }

    if (wpIds.size === 0) return elementIds;

    const result = new Set(elementIds);
    let expanded = false;
    for (const [eid, wpId] of this.wpExpansionMap) {
      if (wpIds.has(wpId) && !result.has(eid)) {
        result.add(eid);
        expanded = true;
      }
    }
    return expanded ? [...result] : elementIds;
  }

  // ============================================
  // TRANSITION METHODS
  // ============================================

  enterWorkPackageMode(): void {
    this.transitionTo(ViewerState.WorkPackageMode, {
      focusedWorkPackageId: null,
      focusedAssemblyId: null,
      focusedItemName: null,
      assemblyFocusFromWp: false,
    });
  }

  exitWorkPackageMode(): void {
    this.transitionTo(ViewerState.Default, {
      focusedWorkPackageId: null,
      focusedAssemblyId: null,
      focusedItemName: null,
      assemblyFocusFromWp: false,
    });
  }

  focusWorkPackage(wpId: string, name?: string): void {
    // Auto-enter WP mode if coming from Default so the transition chain is valid
    if (this.currentState() === ViewerState.Default) {
      this.transitionTo(ViewerState.WorkPackageMode);
    }

    this.transitionTo(ViewerState.WorkPackageFocus, {
      focusedWorkPackageId: wpId,
      focusedAssemblyId: null,
      focusedItemName: name ?? null,
      assemblyFocusFromWp: false,
    });
  }

  exitWorkPackageFocus(): void {
    this.softFocusMode.set(false);
    this.clearAssemblySubFocus();
    this.transitionTo(ViewerState.WorkPackageMode, {
      focusedWorkPackageId: null,
      focusedAssemblyId: null,
      focusedItemName: null,
      assemblyFocusFromWp: false,
    });
  }

  enterWorkPackageCreation(): void {
    this.transitionTo(ViewerState.WorkPackageCreation);
  }

  exitWorkPackageCreation(): void {
    const ctx = this.context();
    if (ctx.focusedWorkPackageId) {
      this.transitionTo(ViewerState.WorkPackageFocus);
    } else {
      this.transitionTo(ViewerState.WorkPackageMode);
    }
  }

  enterAssemblyMode(): void {
    this.transitionTo(ViewerState.AssemblyMode, {
      focusedWorkPackageId: null,
      focusedAssemblyId: null,
      focusedItemName: null,
      assemblyFocusFromWp: false,
    });
  }

  exitAssemblyMode(): void {
    this.transitionTo(ViewerState.Default, {
      focusedWorkPackageId: null,
      focusedAssemblyId: null,
      focusedItemName: null,
      assemblyFocusFromWp: false,
    });
  }

  focusAssembly(assemblyId: string, name?: string): void {
    const current = this.currentState();
    const fromWp = current === ViewerState.WorkPackageFocus;

    // Auto-enter Assembly mode if coming from Default so the transition chain is valid
    if (current === ViewerState.Default) {
      this.transitionTo(ViewerState.AssemblyMode);
    }

    this.transitionTo(ViewerState.AssemblyFocus, {
      focusedAssemblyId: assemblyId,
      focusedItemName: name ?? null,
      assemblyFocusFromWp: fromWp,
      focusedWorkPackageId: fromWp ? this.context().focusedWorkPackageId : null,
    });
  }

  exitAssemblyFocus(): void {
    const ctx = this.context();
    if (ctx.assemblyFocusFromWp && ctx.focusedWorkPackageId) {
      this.transitionTo(ViewerState.WorkPackageFocus, {
        focusedAssemblyId: null,
        focusedItemName: null,
        assemblyFocusFromWp: false,
      });
    } else {
      this.transitionTo(ViewerState.AssemblyMode, {
        focusedAssemblyId: null,
        focusedItemName: null,
        assemblyFocusFromWp: false,
      });
    }
  }

  enterAssemblyCreation(): void {
    this.transitionTo(ViewerState.AssemblyCreation);
  }

  exitAssemblyCreation(): void {
    this.clearAssemblyCreationAllowedElementIds();
    const ctx = this.context();
    if (ctx.focusedWorkPackageId) {
      this.transitionTo(ViewerState.WorkPackageFocus);
    } else {
      this.transitionTo(ViewerState.AssemblyMode);
    }
  }

  /**
   * Restricts selection to these element IDs during AssemblyCreation (inline WP panel flow).
   */
  setAssemblyCreationAllowedElementIds(ids: string[]): void {
    this.assemblyCreationAllowedElementIds.clear();
    for (const id of ids) {
      this.assemblyCreationAllowedElementIds.add(id);
    }
  }

  clearAssemblyCreationAllowedElementIds(): void {
    this.assemblyCreationAllowedElementIds.clear();
  }

  /**
   * Reset the state machine to Default. Called when the model is
   * unloaded or the viewer is destroyed.
   */
  reset(): void {
    this.currentState.set(ViewerState.Default);
    this.context.set({ ...INITIAL_CONTEXT });
    this.softFocusMode.set(false);
    this.clearAssemblyCreationAllowedElementIds();
    this.clearAssemblySubFocus();
    this.assignedElementIds.clear();
    this.assemblyExpansionMap.clear();
    this.wpExpansionMap.clear();
    this.focusedElementIdSet.clear();
    this._pendingAssemblyWpId.set(null);
  }

  // ============================================
  // VISUAL RULE APPLICATION
  // ============================================

  /**
   * Apply the visual rules for the current state.
   *
   * This is the single point where colorization, filtering,
   * transparency, and auto-zoom are applied after a state transition.
   *
   * @param viewer The ViewerIntegrationService for executing viewer commands
   * @param assemblies Current assembly data
   * @param workPackages Current work package data
   * @param options Optional: `autoZoomDelayMs` waits before auto-zoom (e.g. Focus page after silent filter).
   */
  async applyVisualRules(
    viewer: {
      clearAllColors(): Promise<void>;
      colorizeByAssemblies(
        assemblies: IFabItem[],
        allElementIds: string[],
        loosePartIds?: string[],
        ghostUnassigned?: boolean
      ): Promise<void>;
      colorizeByWorkPackages(
        workPackages: IFabItem[],
        assemblies: IFabItem[],
        allElementIds: string[],
        ghostUnassigned?: boolean
      ): Promise<void>;
      colorizeByStatus(assemblies: IFabItem[], allElementIds: string[]): Promise<void>;
      /** "Ghost unassigned" appearance preference (Appearance tab toggle). */
      ghostUnassigned(): boolean;
      colorizeElements(elementIds: string[], color: string, opacity?: number): Promise<void>;
      setElementsGhosted(elementIds: string[]): Promise<void>;
      applyFilter(visibleElementIds: string[], allElementIds?: string[]): Promise<void>;
      showAllElements(): Promise<void>;
      selectElementsInViewer(elementIds: string[]): Promise<boolean>;
      zoomToElements(elementIds: string[]): Promise<void>;
      fitToSelection?(): void;
      getAvailableElementIds(): Promise<string[]>;
    },
    assemblies: IFabItem[],
    workPackages: IFabItem[],
    options?: { autoZoomDelayMs?: number }
  ): Promise<void> {
    const state = this.currentState();
    const baseConfig = VIEWER_STATE_CONFIGS[state];

    // When assembly sub-focus is active, behave like AssemblyFocus
    const subFocusActive = this.isAssemblySubFocusActive() && state === ViewerState.WorkPackageFocus;
    const config: ViewerStateConfig = subFocusActive ? VIEWER_STATE_CONFIGS[ViewerState.AssemblyFocus] : baseConfig;

    // Keep expansion maps current so selection interception works
    this.updateExpansionMaps(assemblies, workPackages);

    // Build the focused-element set so interceptSelection can reject non-focused clicks
    this.focusedElementIdSet.clear();
    if (config.silentFilter) {
      const focusedIds = this.getFocusedElementIds(assemblies, workPackages);
      if (focusedIds) {
        for (const id of focusedIds) this.focusedElementIdSet.add(id);
      }
    }

    // Restore any prior silent-filter hiding before reapplying
    await viewer.showAllElements();
    await viewer.clearAllColors();

    let allElementIds = await viewer.getAvailableElementIds();

    // Derive element IDs from assembly/WP data when the viewer can't enumerate them
    if (allElementIds.length === 0) {
      allElementIds = this.collectKnownElementIds(assemblies, workPackages);
    }

    // --- Colorization (applied first so the silent filter can override) ---
    const colorableIds = config.silentFilter
      ? this.getFocusedElementIds(assemblies, workPackages) ?? allElementIds
      : allElementIds;

    const effectiveColor = subFocusActive ? config.colorByMode : this.effectiveColorByMode();

    // Skip standard colorization when the transparency rule will apply colored ghosts,
    // because colorizeByAssemblies ghosts unassigned parts (which must stay full brightness
    // in creation mode).
    const colorHandledByTransparencyRule = config.transparencyRule && effectiveColor !== 'default';
    // Ghost the unassigned remainder in focus/silent-filter states (where
    // dimming everything outside the focused set is the intent) OR when the
    // user has enabled the "ghost unassigned" appearance toggle. Plain
    // AssemblyMode / WorkPackageMode otherwise leave the rest at full opacity
    // (ghosting the whole-model remainder there was an unintended side effect
    // of enabling element enumeration).
    const ghostUnassigned = config.silentFilter || viewer.ghostUnassigned();
    if (!colorHandledByTransparencyRule) {
      switch (effectiveColor) {
        case 'assemblies': {
          let loosePartIds: string[] | undefined;
          if (state === ViewerState.WorkPackageFocus && !subFocusActive) {
            const loose = this.getLoosePartIdsForFocusedWp(workPackages);
            if (loose.length > 0) loosePartIds = loose;
          }
          await viewer.colorizeByAssemblies(assemblies, colorableIds, loosePartIds, ghostUnassigned);
          break;
        }
        case 'workPackages':
          await viewer.colorizeByWorkPackages(workPackages, assemblies, colorableIds, ghostUnassigned);
          break;
        case 'status':
          await viewer.colorizeByStatus(assemblies, colorableIds);
          break;
        default:
          break;
      }
    }

    // --- Silent Filter (after colorization so opacity-0 overrides colors) ---
    if (config.silentFilter) {
      const focusedIds = this.getFocusedElementIds(assemblies, workPackages);
      if (focusedIds && focusedIds.length > 0) {
        if (this.softFocusMode()) {
          const focusedSet = new Set(focusedIds);
          const nonFocusedIds = allElementIds.filter((id) => !focusedSet.has(id));
          if (nonFocusedIds.length > 0) {
            await viewer.setElementsGhosted(nonFocusedIds);
          }
        } else {
          await viewer.applyFilter(focusedIds, allElementIds);
        }
      }
    }

    // --- Transparency Rule ---
    if (config.transparencyRule) {
      if (this.assignedElementIds.size > 0) {
        const ghostIds = Array.from(this.assignedElementIds).filter((id) => allElementIds.includes(id));
        if (ghostIds.length > 0) {
          if (effectiveColor !== 'default') {
            // Colored ghost: apply each assembly's color at reduced opacity
            const GHOST_OPACITY = 0.25;
            const coloredIds = new Set<string>();
            for (const assembly of assemblies) {
              if (assembly.assemblyColor && assembly.itemIds?.length) {
                const ids = assembly.itemIds.filter(
                  (id) => this.assignedElementIds.has(id) && allElementIds.includes(id)
                );
                if (ids.length > 0) {
                  await viewer.colorizeElements(ids, assembly.assemblyColor, GHOST_OPACITY);
                  ids.forEach((id) => coloredIds.add(id));
                }
              }
            }
            const remaining = ghostIds.filter((id) => !coloredIds.has(id));
            if (remaining.length > 0) {
              await viewer.setElementsGhosted(remaining);
            }
          } else {
            await viewer.setElementsGhosted(ghostIds);
          }
        }
      }

      // Colorize available (non-assigned) assembly elements at full opacity so that
      // assembly colors are visible in creation modes (e.g. WorkPackageCreation).
      // In AssemblyCreation, all existing assembly elements are in assignedElementIds
      // (they become ghosted above), so this loop is effectively a no-op for that mode.
      if (effectiveColor === 'assemblies') {
        for (const assembly of assemblies) {
          if (assembly.assemblyColor && assembly.itemIds?.length) {
            const availableIds = assembly.itemIds.filter(
              (id) => !this.assignedElementIds.has(id) && allElementIds.includes(id)
            );
            if (availableIds.length > 0) {
              await viewer.colorizeElements(availableIds, assembly.assemblyColor);
            }
          }
        }
      }
    }

    // --- Auto-zoom to focused entity ---
    if (config.autoZoom) {
      const focusedIds = this.getFocusedElementIds(assemblies, workPackages);
      if (focusedIds && focusedIds.length > 0) {
        const delayMs = options?.autoZoomDelayMs ?? 0;
        if (delayMs > 0) {
          await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
        }
        await viewer.zoomToElements(focusedIds);
      }
    }

    this.visualRulesApplied.next();
  }

  // ============================================
  // TRANSITION VALIDATION
  // ============================================

  canTransitionTo(target: ViewerState): boolean {
    return VALID_TRANSITIONS[this.currentState()].includes(target);
  }

  // ============================================
  // PRIVATE
  // ============================================

  private transitionTo(target: ViewerState, contextUpdates?: Partial<ViewerStateContext>): void {
    if (!this.canTransitionTo(target)) {
      console.warn(`[ViewerStateMachine] Invalid transition from ${this.currentState()} to ${target}`);
      return;
    }

    // Auto-clear assembly sub-focus when leaving WorkPackageFocus
    if (this.currentState() === ViewerState.WorkPackageFocus && target !== ViewerState.WorkPackageFocus) {
      this.clearAssemblySubFocus();
    }

    this.context.update((prev) => ({
      ...prev,
      state: target,
      ...(contextUpdates ?? {}),
    }));

    this.currentState.set(target);
  }
}
