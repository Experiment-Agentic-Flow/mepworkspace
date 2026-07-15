import { TestBed } from '@angular/core/testing';
import { ViewerStateMachineService } from './viewer-state-machine.service';
import { ViewerState, VIEWER_STATE_CONFIGS } from '../../models/viewer-state.model';
import { IFabItem } from '../../models/assembly.model';

const VIEWER_MODE_OVERRIDES_STORAGE_KEY = 'fabui-viewer-mode-overrides-v1';

describe('ViewerStateMachineService', () => {
  let service: ViewerStateMachineService;

  beforeEach(() => {
    localStorage.removeItem(VIEWER_MODE_OVERRIDES_STORAGE_KEY);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ViewerStateMachineService);
  });

  afterEach(() => {
    service.reset();
    localStorage.removeItem(VIEWER_MODE_OVERRIDES_STORAGE_KEY);
  });

  // ============================================
  // INITIAL STATE
  // ============================================

  it('should start in Default state', () => {
    expect(service.currentState()).toBe(ViewerState.Default);
  });

  it('should have default context', () => {
    const ctx = service.context();
    expect(ctx.focusedWorkPackageId).toBeNull();
    expect(ctx.focusedAssemblyId).toBeNull();
    expect(ctx.previousUserFilter).toBeNull();
    expect(ctx.assemblyFocusFromWp).toBe(false);
  });

  // ============================================
  // COMPUTED DERIVATIONS
  // ============================================

  it('should derive colorByMode from state config', () => {
    expect(service.colorByMode()).toBe('default');
    service.enterWorkPackageMode();
    expect(service.colorByMode()).toBe('workPackages');
  });

  it('should derive selectionMode from state config', () => {
    expect(service.selectionMode()).toBe('part');
    service.enterWorkPackageMode();
    expect(service.selectionMode()).toBe('workPackage');
  });

  it('should derive silentFilterActive from state config', () => {
    expect(service.silentFilterActive()).toBe(false);
    service.enterWorkPackageMode();
    service.focusWorkPackage('wp-1');
    expect(service.silentFilterActive()).toBe(true);
  });

  it('should derive transparencyRuleActive from state config', () => {
    expect(service.transparencyRuleActive()).toBe(false);
    service.enterAssemblyMode();
    service.enterAssemblyCreation();
    expect(service.transparencyRuleActive()).toBe(true);
  });

  it('should derive bomGroupingMode correctly', () => {
    expect(service.bomGroupingMode()).toBe('flat');

    service.enterWorkPackageMode();
    expect(service.bomGroupingMode()).toBe('byWorkPackage');

    service.focusWorkPackage('wp-1');
    expect(service.bomGroupingMode()).toBe('byAssembly');

    service.exitWorkPackageFocus();
    service.enterWorkPackageCreation();
    expect(service.bomGroupingMode()).toBe('byAssembly');
  });

  it('should derive isFocusMode correctly', () => {
    expect(service.isFocusMode()).toBe(false);

    service.enterWorkPackageMode();
    service.focusWorkPackage('wp-1');
    expect(service.isFocusMode()).toBe(true);

    service.exitWorkPackageFocus();
    expect(service.isFocusMode()).toBe(false);
  });

  it('should derive isCreationMode correctly', () => {
    expect(service.isCreationMode()).toBe(false);

    service.enterAssemblyMode();
    service.enterAssemblyCreation();
    expect(service.isCreationMode()).toBe(true);

    service.exitAssemblyCreation();
    expect(service.isCreationMode()).toBe(false);
  });

  it('should allow advanced selection (Tab / Shift+click path) in WorkPackageCreation and WorkPackageFocus', () => {
    expect(service.isAutoSelectionAllowed()).toBe(true);

    service.enterWorkPackageMode();
    service.enterWorkPackageCreation();
    expect(service.isAutoSelectionAllowed()).toBe(true);

    service.exitWorkPackageCreation();
    service.focusWorkPackage('wp-1');
    expect(service.isAutoSelectionAllowed()).toBe(true);
  });

  // ============================================
  // VALID TRANSITIONS
  // ============================================

  describe('Work Package transitions', () => {
    it('should transition Default → WorkPackageMode', () => {
      service.enterWorkPackageMode();
      expect(service.currentState()).toBe(ViewerState.WorkPackageMode);
    });

    it('should transition WorkPackageMode → Default', () => {
      service.enterWorkPackageMode();
      service.exitWorkPackageMode();
      expect(service.currentState()).toBe(ViewerState.Default);
    });

    it('should transition WorkPackageMode → WorkPackageFocus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      expect(service.currentState()).toBe(ViewerState.WorkPackageFocus);
      expect(service.context().focusedWorkPackageId).toBe('wp-1');
    });

    it('should transition WorkPackageFocus → WorkPackageMode', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.exitWorkPackageFocus();
      expect(service.currentState()).toBe(ViewerState.WorkPackageMode);
      expect(service.context().focusedWorkPackageId).toBeNull();
    });

    it('should transition WorkPackageMode → WorkPackageCreation', () => {
      service.enterWorkPackageMode();
      service.enterWorkPackageCreation();
      expect(service.currentState()).toBe(ViewerState.WorkPackageCreation);
    });

    it('should transition WorkPackageCreation → WorkPackageMode', () => {
      service.enterWorkPackageMode();
      service.enterWorkPackageCreation();
      service.exitWorkPackageCreation();
      expect(service.currentState()).toBe(ViewerState.WorkPackageMode);
    });
  });

  describe('Assembly transitions', () => {
    it('should transition Default → AssemblyMode', () => {
      service.enterAssemblyMode();
      expect(service.currentState()).toBe(ViewerState.AssemblyMode);
    });

    it('should transition AssemblyMode → Default', () => {
      service.enterAssemblyMode();
      service.exitAssemblyMode();
      expect(service.currentState()).toBe(ViewerState.Default);
    });

    it('should transition AssemblyMode → AssemblyFocus', () => {
      service.enterAssemblyMode();
      service.focusAssembly('asm-1');
      expect(service.currentState()).toBe(ViewerState.AssemblyFocus);
      expect(service.context().focusedAssemblyId).toBe('asm-1');
      expect(service.context().assemblyFocusFromWp).toBe(false);
    });

    it('should transition AssemblyMode → AssemblyCreation', () => {
      service.enterAssemblyMode();
      service.enterAssemblyCreation();
      expect(service.currentState()).toBe(ViewerState.AssemblyCreation);
    });

    it('should transition AssemblyCreation → AssemblyMode', () => {
      service.enterAssemblyMode();
      service.enterAssemblyCreation();
      service.exitAssemblyCreation();
      expect(service.currentState()).toBe(ViewerState.AssemblyMode);
    });
  });

  describe('Cross-domain transitions (WP Focus → Assembly Focus)', () => {
    it('should transition WorkPackageFocus → AssemblyFocus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.focusAssembly('asm-1');

      expect(service.currentState()).toBe(ViewerState.AssemblyFocus);
      expect(service.context().assemblyFocusFromWp).toBe(true);
      expect(service.context().focusedWorkPackageId).toBe('wp-1');
      expect(service.context().focusedAssemblyId).toBe('asm-1');
    });

    it('should return to WorkPackageFocus when exiting AssemblyFocus that came from WP', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.focusAssembly('asm-1');
      service.exitAssemblyFocus();

      expect(service.currentState()).toBe(ViewerState.WorkPackageFocus);
      expect(service.context().focusedWorkPackageId).toBe('wp-1');
      expect(service.context().focusedAssemblyId).toBeNull();
    });

    it('should return to AssemblyMode when exiting AssemblyFocus that came from Assembly panel', () => {
      service.enterAssemblyMode();
      service.focusAssembly('asm-1');
      service.exitAssemblyFocus();

      expect(service.currentState()).toBe(ViewerState.AssemblyMode);
    });
  });

  // ============================================
  // INVALID TRANSITIONS
  // ============================================

  it('should warn and stay in state on invalid transition', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

    service.enterWorkPackageCreation(); // Invalid from Default
    expect(service.currentState()).toBe(ViewerState.Default);
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  it('should report canTransitionTo correctly', () => {
    expect(service.canTransitionTo(ViewerState.WorkPackageMode)).toBe(true);
    expect(service.canTransitionTo(ViewerState.AssemblyMode)).toBe(true);
    expect(service.canTransitionTo(ViewerState.WorkPackageCreation)).toBe(false);
    expect(service.canTransitionTo(ViewerState.AssemblyFocus)).toBe(false);
  });

  // ============================================
  // RESET
  // ============================================

  it('should reset to initial state', () => {
    service.enterWorkPackageMode();
    service.focusWorkPackage('wp-1');

    service.reset();

    expect(service.currentState()).toBe(ViewerState.Default);
    expect(service.context().focusedWorkPackageId).toBeNull();
    expect(service.context().focusedAssemblyId).toBeNull();
  });

  // ============================================
  // SELECTION INTERCEPTION
  // ============================================

  describe('interceptSelection', () => {
    it('should return raw IDs in Default mode (part selection)', () => {
      const result = service.interceptSelection(['a', 'b', 'c']);
      expect(result).toEqual(['a', 'b', 'c']);
    });

    it('should filter out assigned IDs in creation mode', () => {
      service.enterAssemblyMode();
      service.enterAssemblyCreation();
      service.setAssignedElementIds(new Set(['b', 'c']));

      const result = service.interceptSelection(['a', 'b', 'c', 'd']);
      expect(result).toEqual(['a', 'd']);
    });

    it('should expand to assemblies in assembly selection mode', () => {
      const assemblies: IFabItem[] = [
        { id: 'asm-1', fabItemType: 'assembly', name: 'Spool 1', itemIds: ['a', 'b'] },
        { id: 'asm-2', fabItemType: 'assembly', name: 'Spool 2', itemIds: ['c', 'd'] },
      ];
      service.updateExpansionMaps(assemblies, []);

      service.enterAssemblyMode();

      const result = service.interceptSelection(['a']);
      expect(result).toContain('a');
      expect(result).toContain('b');
      expect(result).not.toContain('c');
    });

    it('should return empty array for empty input', () => {
      expect(service.interceptSelection([])).toEqual([]);
    });
  });

  // ============================================
  // EXPANSION MAPS
  // ============================================

  describe('updateExpansionMaps', () => {
    it('should populate assembly expansion map', () => {
      const assemblies: IFabItem[] = [{ id: 'asm-1', fabItemType: 'assembly', name: 'Spool 1', itemIds: ['a', 'b'] }];
      service.updateExpansionMaps(assemblies, []);

      service.enterAssemblyMode();
      const result = service.interceptSelection(['a']);
      expect(result.sort()).toEqual(['a', 'b']);
    });
  });

  // ============================================
  // ASSIGNED ELEMENT IDS
  // ============================================

  describe('assigned element IDs', () => {
    it('should track assigned element IDs', () => {
      service.setAssignedElementIds(new Set(['a', 'b']));
      expect(service.getAssignedElementIds()).toEqual(new Set(['a', 'b']));
    });

    it('should add to assigned element IDs', () => {
      service.setAssignedElementIds(new Set(['a']));
      service.addAssignedElementIds(['b', 'c']);
      expect(service.getAssignedElementIds()).toEqual(new Set(['a', 'b', 'c']));
    });

    it('should clear assigned IDs on reset', () => {
      service.setAssignedElementIds(new Set(['a']));
      service.reset();
      expect(service.getAssignedElementIds().size).toBe(0);
    });
  });

  // ============================================
  // ELEMENT ID MIGRATION (viewer identity, §8.3)
  // ============================================

  describe('remapElementIds', () => {
    it('re-keys the assigned set so an active creation mode filters GUID clicks', () => {
      // Creation mode entered while records still carried legacy numeric ids.
      service.enterAssemblyMode();
      service.enterAssemblyCreation();
      service.setAssignedElementIds(new Set(['m1.trb-379']));

      // The federated viewer reports the entity's {entityId, guid} pair.
      service.remapElementIds([{ from: 'm1.trb-379', to: 'm1.trb-gA' }]);

      expect(service.getAssignedElementIds()).toEqual(new Set(['m1.trb-gA']));
      // The click arrives under the GUID identity - it must be filtered.
      expect(service.interceptSelection(['m1.trb-gA', 'm1.trb-free'])).toEqual(['m1.trb-free']);
    });

    it('leaves unrelated assigned ids alone', () => {
      service.setAssignedElementIds(new Set(['m1.trb-1', 'm1.trb-2']));

      service.remapElementIds([{ from: 'm1.trb-1', to: 'm1.trb-gA' }]);

      expect(service.getAssignedElementIds()).toEqual(new Set(['m1.trb-gA', 'm1.trb-2']));
    });

    it('re-keys expansion map keys and values so assembly-level selection expands', () => {
      const assemblies: IFabItem[] = [
        { id: 'asm-1', fabItemType: 'assembly', name: 'Spool 1', itemIds: ['m1.trb-1', 'm1.trb-2'] },
      ];
      service.updateExpansionMaps(assemblies, []);
      service.enterAssemblyMode();

      service.remapElementIds([
        { from: 'm1.trb-1', to: 'm1.trb-gA' },
        { from: 'm1.trb-2', to: 'm1.trb-gB' },
      ]);

      // Clicking the re-keyed element expands to the re-keyed assembly set.
      expect(service.interceptSelection(['m1.trb-gA']).sort()).toEqual(['m1.trb-gA', 'm1.trb-gB']);
    });

    it('is a no-op for an empty alias list', () => {
      service.setAssignedElementIds(new Set(['a']));

      service.remapElementIds([]);

      expect(service.getAssignedElementIds()).toEqual(new Set(['a']));
    });
  });

  // ============================================
  // BREADCRUMBS
  // ============================================

  describe('breadcrumbs', () => {
    it('should be empty in Default state', () => {
      expect(service.breadcrumbs()).toEqual([]);
    });

    it('should show Model > Work Packages in WP Mode', () => {
      service.enterWorkPackageMode();
      const crumbs = service.breadcrumbs();
      expect(crumbs.length).toBe(2);
      expect(crumbs[0].label).toBe('Model');
      expect(crumbs[1].label).toBe('Work Packages');
    });

    it('should show Model > Work Packages > WP-ID in WP Focus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      const crumbs = service.breadcrumbs();
      expect(crumbs.length).toBe(3);
      expect(crumbs[2].label).toBe('wp-1');
      expect(crumbs[2].contextId).toBe('wp-1');
    });

    it('should show Model > Assemblies in Assembly Mode', () => {
      service.enterAssemblyMode();
      const crumbs = service.breadcrumbs();
      expect(crumbs.length).toBe(2);
      expect(crumbs[1].label).toBe('Assemblies');
    });

    it('should show full trail in WP Focus → Assembly Focus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.focusAssembly('asm-1');
      const crumbs = service.breadcrumbs();
      expect(crumbs.length).toBeGreaterThanOrEqual(4);
      expect(crumbs[crumbs.length - 1].label).toBe('asm-1');
    });
  });

  // ============================================
  // MODE SETTINGS OVERRIDES
  // ============================================

  describe('mode overrides', () => {
    it('should return static defaults when no override is set', () => {
      expect(service.effectiveColorByMode()).toBe('default');
      expect(service.effectiveSelectionMode()).toBe('part');
      expect(service.effectiveShowTags()).toBe('off');
    });

    it('getModeOverride should return static defaults for unconfigured state', () => {
      const override = service.getModeOverride(ViewerState.AssemblyMode);
      expect(override.colorize).toBe(true);
      expect(override.selectionMode).toBe('assembly');
      expect(override.showTags).toBe(true);
    });

    it('getModeOverride should return stored override when set', () => {
      const custom = { colorize: false, showTags: false, selectionMode: 'part' as const };
      service.setModeOverride(ViewerState.AssemblyMode, custom);
      expect(service.getModeOverride(ViewerState.AssemblyMode)).toEqual(custom);
    });

    it('should disable colorization when override.colorize is false', () => {
      service.enterAssemblyMode();
      expect(service.effectiveColorByMode()).toBe('assemblies');

      service.setModeOverride(ViewerState.AssemblyMode, {
        colorize: false,
        showTags: true,
        selectionMode: 'assembly',
      });
      expect(service.effectiveColorByMode()).toBe('default');
    });

    it('should disable tags when override.showTags is false', () => {
      service.enterAssemblyMode();
      expect(service.effectiveShowTags()).toBe('assembly');

      service.setModeOverride(ViewerState.AssemblyMode, {
        colorize: true,
        showTags: false,
        selectionMode: 'assembly',
      });
      expect(service.effectiveShowTags()).toBe('off');
    });

    it('should override selectionMode', () => {
      service.enterAssemblyMode();
      expect(service.effectiveSelectionMode()).toBe('assembly');

      service.setModeOverride(ViewerState.AssemblyMode, {
        colorize: true,
        showTags: true,
        selectionMode: 'part',
      });
      expect(service.effectiveSelectionMode()).toBe('part');
    });

    it('should use effective selectionMode in interceptSelection', () => {
      const assemblies: IFabItem[] = [{ id: 'asm-1', fabItemType: 'assembly', name: 'Spool 1', itemIds: ['a', 'b'] }];
      service.updateExpansionMaps(assemblies, []);
      service.enterAssemblyMode();

      // Default: assembly mode expands selection
      let result = service.interceptSelection(['a']);
      expect(result).toContain('b');

      // Override to part mode: should not expand
      service.setModeOverride(ViewerState.AssemblyMode, {
        colorize: true,
        showTags: true,
        selectionMode: 'part',
      });
      result = service.interceptSelection(['a']);
      expect(result).toEqual(['a']);
    });

    it('overrides should not affect other states', () => {
      service.setModeOverride(ViewerState.AssemblyMode, {
        colorize: false,
        showTags: false,
        selectionMode: 'part',
      });

      service.enterWorkPackageMode();
      expect(service.effectiveColorByMode()).toBe('workPackages');
      expect(service.effectiveSelectionMode()).toBe('workPackage');
    });
  });

  // ============================================
  // ASSEMBLY SUB-FOCUS (within WP Focus)
  // ============================================

  describe('assembly sub-focus', () => {
    it('should start with null sub-focus', () => {
      expect(service.assemblySubFocusId()).toBeNull();
      expect(service.assemblySubFocusName()).toBeNull();
      expect(service.assemblySubFocusGroupId()).toBeNull();
      expect(service.assemblySubFocusGroupName()).toBeNull();
    });

    it('should set and read sub-focus', () => {
      service.setAssemblySubFocus('asm-1', 'Spool 1');
      expect(service.assemblySubFocusId()).toBe('asm-1');
      expect(service.assemblySubFocusName()).toBe('Spool 1');
      expect(service.assemblySubFocusGroupId()).toBeNull();
      expect(service.assemblySubFocusGroupName()).toBeNull();
    });

    it('should set optional group segment on sub-focus', () => {
      service.setAssemblySubFocus('asm-1', 'Spool 1', { id: 'grp-1', name: 'Group A' });
      expect(service.assemblySubFocusGroupId()).toBe('grp-1');
      expect(service.assemblySubFocusGroupName()).toBe('Group A');
    });

    it('should clear sub-focus', () => {
      service.setAssemblySubFocus('asm-1', 'Spool 1', { id: 'grp-1', name: 'Group A' });
      service.clearAssemblySubFocus();
      expect(service.assemblySubFocusId()).toBeNull();
      expect(service.assemblySubFocusName()).toBeNull();
      expect(service.assemblySubFocusGroupId()).toBeNull();
      expect(service.assemblySubFocusGroupName()).toBeNull();
    });

    it('should clear sub-focus when exiting WP focus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.setAssemblySubFocus('asm-1', 'Spool 1');

      service.exitWorkPackageFocus();
      expect(service.assemblySubFocusId()).toBeNull();
    });

    it('should clear sub-focus when transitioning out of WP focus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.setAssemblySubFocus('asm-1', 'Spool 1');

      // Transition to AssemblyFocus (valid from WPFocus)
      service.focusAssembly('asm-1');
      expect(service.assemblySubFocusId()).toBeNull();
    });

    it('should clear sub-focus on reset', () => {
      service.setAssemblySubFocus('asm-1', 'Spool 1', { id: 'g', name: 'G' });
      service.reset();
      expect(service.assemblySubFocusId()).toBeNull();
      expect(service.assemblySubFocusName()).toBeNull();
      expect(service.assemblySubFocusGroupId()).toBeNull();
      expect(service.assemblySubFocusGroupName()).toBeNull();
    });

    it('should preserve sub-focus when staying in WP focus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      service.setAssemblySubFocus('asm-1', 'Spool 1');

      expect(service.currentState()).toBe(ViewerState.WorkPackageFocus);
      expect(service.assemblySubFocusId()).toBe('asm-1');
    });
  });

  // ============================================
  // STATE CONFIG CONSISTENCY
  // ============================================

  it('should have configs for all ViewerState values', () => {
    const allStates = Object.values(ViewerState);
    for (const state of allStates) {
      expect(VIEWER_STATE_CONFIGS[state]).toBeDefined();
    }
  });

  // ============================================
  // FOCUSED ELEMENT IDS
  // ============================================

  describe('getFocusedElementIds', () => {
    const assemblies: IFabItem[] = [
      { id: 'asm-1', fabItemType: 'assembly', name: 'Spool 1', itemIds: ['a', 'b'], workPackageId: 'wp-1' },
      { id: 'asm-2', fabItemType: 'assembly', name: 'Spool 2', itemIds: ['c', 'd'], workPackageId: 'wp-2' },
    ];

    it('should return null in Default state', () => {
      expect(service.getFocusedElementIds(assemblies, [])).toBeNull();
    });

    it('should return WP elements in WP Focus', () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1');
      const ids = service.getFocusedElementIds(assemblies, []);
      expect(ids).toEqual(['a', 'b']);
    });

    it('should return assembly elements in Assembly Focus', () => {
      service.enterAssemblyMode();
      service.focusAssembly('asm-1');
      const ids = service.getFocusedElementIds(assemblies, []);
      expect(ids).toEqual(['a', 'b']);
    });
  });

  // ============================================
  // APPLY VISUAL RULES — assembly colorization
  // ============================================

  describe('applyVisualRules — assembly colorization in creation modes', () => {
    function makeViewer() {
      return {
        clearAllColors: jest.fn().mockResolvedValue(undefined),
        colorizeByAssemblies: jest.fn().mockResolvedValue(undefined),
        colorizeByWorkPackages: jest.fn().mockResolvedValue(undefined),
        colorizeByStatus: jest.fn().mockResolvedValue(undefined),
        ghostUnassigned: jest.fn().mockReturnValue(false),
        colorizeElements: jest.fn().mockResolvedValue(undefined),
        setElementsGhosted: jest.fn().mockResolvedValue(undefined),
        applyFilter: jest.fn().mockResolvedValue(undefined),
        showAllElements: jest.fn().mockResolvedValue(undefined),
        selectElementsInViewer: jest.fn().mockResolvedValue(true),
        zoomToElements: jest.fn().mockResolvedValue(undefined),
        getAvailableElementIds: jest.fn().mockResolvedValue(['a', 'b', 'c', 'd', 'e']),
      };
    }

    const assemblies: IFabItem[] = [
      { id: 'asm-1', fabItemType: 'assembly', name: 'Spool 1', itemIds: ['a', 'b'], assemblyColor: '#ff0000' },
      { id: 'asm-2', fabItemType: 'assembly', name: 'Spool 2', itemIds: ['c', 'd'], assemblyColor: '#00ff00' },
    ];

    it('should colorize available assembly elements at full opacity in WorkPackageCreation with no excluded elements', async () => {
      service.enterWorkPackageMode();
      service.enterWorkPackageCreation();
      service.setAssignedElementIds(new Set());

      const viewer = makeViewer();
      await service.applyVisualRules(viewer, assemblies, []);

      // Both assemblies are available → both should be colorized at full opacity
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['a', 'b'], '#ff0000');
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['c', 'd'], '#00ff00');
      expect(viewer.setElementsGhosted).not.toHaveBeenCalled();
      expect(viewer.colorizeByAssemblies).not.toHaveBeenCalled();
    });

    it('should colorize available assembly elements and ghost excluded assembly elements in WorkPackageCreation', async () => {
      service.enterWorkPackageMode();
      service.enterWorkPackageCreation();
      // asm-2's elements are already assigned to another WP
      service.setAssignedElementIds(new Set(['c', 'd']));

      const viewer = makeViewer();
      await service.applyVisualRules(viewer, assemblies, []);

      // asm-1 is available → full-opacity colorization
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['a', 'b'], '#ff0000');
      // asm-2 is excluded → colored ghost at 0.25 opacity
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['c', 'd'], '#00ff00', 0.25);
      expect(viewer.colorizeByAssemblies).not.toHaveBeenCalled();
    });

    it('should ghost all assembly elements and not colorize any in AssemblyCreation (creating new assembly)', async () => {
      service.enterAssemblyMode();
      service.enterAssemblyCreation();
      // All existing assembly elements are assigned (taken by existing assemblies)
      service.setAssignedElementIds(new Set(['a', 'b', 'c', 'd']));

      const viewer = makeViewer();
      await service.applyVisualRules(viewer, assemblies, []);

      // Both assemblies fully assigned → both ghosted at 0.25 opacity
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['a', 'b'], '#ff0000', 0.25);
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['c', 'd'], '#00ff00', 0.25);
      // No full-opacity colorization since all assembly elements are excluded
      const fullOpacityCalls = (viewer.colorizeElements as jest.Mock).mock.calls.filter(
        (call) => call.length === 2 || call[2] === undefined
      );
      expect(fullOpacityCalls).toHaveLength(0);
    });

    it('should colorize editing assembly elements at full opacity in AssemblyCreation (editing assembly)', async () => {
      service.enterAssemblyMode();
      service.enterAssemblyCreation();
      // Only asm-2's elements are assigned; asm-1 is the one being edited
      service.setAssignedElementIds(new Set(['c', 'd']));

      const viewer = makeViewer();
      await service.applyVisualRules(viewer, assemblies, []);

      // asm-1 (editing) → full-opacity colorization
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['a', 'b'], '#ff0000');
      // asm-2 → colored ghost at 0.25 opacity
      expect(viewer.colorizeElements).toHaveBeenCalledWith(['c', 'd'], '#00ff00', 0.25);
    });

    it('does NOT ghost the unassigned remainder in plain AssemblyMode', async () => {
      // AssemblyMode (non-focus, non-creation): color the assemblies but leave
      // everything else at full opacity. Regression guard for the bug where
      // canceling assembly creation ghosted all unassigned geometry.
      service.enterAssemblyMode();

      const viewer = makeViewer();
      await service.applyVisualRules(viewer, assemblies, []);

      expect(viewer.colorizeByAssemblies).toHaveBeenCalledWith(assemblies, ['a', 'b', 'c', 'd', 'e'], undefined, false);
    });

    it('ghosts the unassigned remainder in AssemblyMode when the ghost-unassigned toggle is on', async () => {
      service.enterAssemblyMode();

      const viewer = makeViewer();
      viewer.ghostUnassigned.mockReturnValue(true);
      await service.applyVisualRules(viewer, assemblies, []);

      expect(viewer.colorizeByAssemblies).toHaveBeenCalledWith(assemblies, ['a', 'b', 'c', 'd', 'e'], undefined, true);
    });

    it('ghosts the unassigned remainder in WorkPackageFocus (silent-filter state)', async () => {
      service.enterWorkPackageMode();
      service.focusWorkPackage('wp-1', 'WP 1');

      const viewer = makeViewer();
      await service.applyVisualRules(viewer, assemblies, []);

      // Focus states pass ghostUnassigned=true (4th arg) so the non-focused
      // remainder is dimmed.
      const call = (viewer.colorizeByAssemblies as jest.Mock).mock.calls[0];
      expect(call?.[3]).toBe(true);
    });
  });
});
