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
});
