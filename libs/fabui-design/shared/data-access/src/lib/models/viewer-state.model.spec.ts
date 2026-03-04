import {
  ViewerState,
  VIEWER_STATE_CONFIGS,
  VALID_TRANSITIONS,
} from './viewer-state.model';

describe('ViewerState Model', () => {
  const allStates = Object.values(ViewerState);

  it('should define exactly 7 states', () => {
    expect(allStates.length).toBe(7);
  });

  it('should have a config entry for every state', () => {
    for (const state of allStates) {
      expect(VIEWER_STATE_CONFIGS[state]).toBeDefined();
      expect(VIEWER_STATE_CONFIGS[state].colorByMode).toBeDefined();
      expect(VIEWER_STATE_CONFIGS[state].selectionMode).toBeDefined();
    }
  });

  it('should have a valid transitions entry for every state', () => {
    for (const state of allStates) {
      expect(VALID_TRANSITIONS[state]).toBeDefined();
      expect(Array.isArray(VALID_TRANSITIONS[state])).toBe(true);
    }
  });

  it('should only reference valid states in transitions', () => {
    const stateSet = new Set(allStates);
    for (const [source, targets] of Object.entries(VALID_TRANSITIONS)) {
      expect(stateSet.has(source as ViewerState)).toBe(true);
      for (const target of targets) {
        expect(stateSet.has(target)).toBe(true);
      }
    }
  });

  it('should not allow self-transitions', () => {
    for (const [source, targets] of Object.entries(VALID_TRANSITIONS)) {
      expect(targets).not.toContain(source);
    }
  });

  it('Default should have no silent filter or transparency', () => {
    const config = VIEWER_STATE_CONFIGS[ViewerState.Default];
    expect(config.silentFilter).toBe(false);
    expect(config.transparencyRule).toBe(false);
    expect(config.colorByMode).toBe('default');
    expect(config.selectionMode).toBe('part');
  });

  it('Focus states should have silent filter active', () => {
    expect(VIEWER_STATE_CONFIGS[ViewerState.WorkPackageFocus].silentFilter).toBe(true);
    expect(VIEWER_STATE_CONFIGS[ViewerState.AssemblyFocus].silentFilter).toBe(true);
  });

  it('Creation states should have transparency rule active', () => {
    expect(VIEWER_STATE_CONFIGS[ViewerState.WorkPackageCreation].transparencyRule).toBe(true);
    expect(VIEWER_STATE_CONFIGS[ViewerState.AssemblyCreation].transparencyRule).toBe(true);
  });

  it('AssemblyFocus should have auto-zoom enabled', () => {
    expect(VIEWER_STATE_CONFIGS[ViewerState.AssemblyFocus].autoZoom).toBe(true);
  });
});
