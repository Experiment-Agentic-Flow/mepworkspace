import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import {
  GRID_VIEWS_FEATURE_KEY,
  GridViewsPartialState,
  GridViewsSlice,
  initialGridViewsSlice,
  initialGridViewsState,
} from './grid-views.reducer';
import {
  isPopupVisible,
  getViews,
  getSelectedView,
  getSelectedViewGridConfig,
  getIsApplicationSettingsGroupExists,
  isGridViewUpdated,
  getViewById,
  getDefaultView,
  selectGridSlice,
} from './grid-views.selectors';

describe('GridViews Selectors', () => {
  const view1: View = { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } };
  const view2: View = { id: '2', name: 'View 2', gridConfig: { columns: [], filters: [] } };
  const defaultView: View = { id: '3', name: 'Default', gridConfig: { columns: [], filters: [] }, isDefaultView: true };

  // Helpers
  const buildSlice = (overrides: Partial<GridViewsSlice> = {}): GridViewsSlice => ({
    ...initialGridViewsSlice,
    ...overrides,
  });

  const buildState = (slices: Record<string, GridViewsSlice>, popupVisible = false): GridViewsPartialState => ({
    [GRID_VIEWS_FEATURE_KEY]: {
      ...initialGridViewsState,
      createViewPopupVisible: popupVisible,
      grids: slices,
    },
  });

  // Default state for most tests: '' slot with views, selection and defaultView populated
  let state: GridViewsPartialState;

  beforeEach(() => {
    jest.resetAllMocks();
    state = buildState({
      '': buildSlice({
        views: [view1, view2],
        selectedViewId: view1.id,
        isApplicationSettingsGroupExists: true,
        defaultView,
      }),
    });
  });

  // ── isPopupVisible ────────────────────────────────────────────────────────

  describe('isPopupVisible', () => {
    it('should return false when popup is not visible', () => {
      expect(isPopupVisible(state)).toBe(false);
    });

    it('should return true when popup is visible', () => {
      const s = buildState({ '': buildSlice() }, true);
      expect(isPopupVisible(s)).toBe(true);
    });
  });

  // ── selectGridSlice ───────────────────────────────────────────────────────

  describe('selectGridSlice', () => {
    it('should return the slice for the default gridId', () => {
      const result = selectGridSlice()(state);

      expect(result.views).toEqual([view1, view2]);
    });

    it('should return initialGridViewsSlice when the gridId slot does not exist', () => {
      const result = selectGridSlice('nonexistent')(state);

      expect(result).toEqual(initialGridViewsSlice);
    });

    it('should return the correct slice for a named gridId', () => {
      const s = buildState({ 'my-grid': buildSlice({ views: [view2], selectedViewId: view2.id }) });
      const result = selectGridSlice('my-grid')(s);

      expect(result.views).toEqual([view2]);
    });
  });

  // ── getViews ──────────────────────────────────────────────────────────────

  describe('getViews', () => {
    it('should prepend defaultView when present', () => {
      expect(getViews()(state)).toEqual([defaultView, view1, view2]);
    });

    it('should return only stored views when no defaultView is set', () => {
      const s = buildState({ '': buildSlice({ views: [view1, view2] }) });
      expect(getViews()(s)).toEqual([view1, view2]);
    });

    it('should return views for a named gridId', () => {
      const s = buildState({ 'bid-grid': buildSlice({ views: [view2], defaultView }) });
      expect(getViews('bid-grid')(s)).toEqual([defaultView, view2]);
    });

    it('should return an empty array when the gridId slot does not exist', () => {
      expect(getViews('nonexistent')(state)).toEqual([]);
    });
  });

  // ── getSelectedView ───────────────────────────────────────────────────────

  describe('getSelectedView', () => {
    it('should return the view whose id matches selectedViewId', () => {
      expect(getSelectedView()(state)).toEqual(view1);
    });

    it('should return the defaultView when selectedViewId matches it', () => {
      const s = buildState({
        '': buildSlice({ views: [view1], selectedViewId: defaultView.id, defaultView }),
      });
      expect(getSelectedView()(s)).toEqual(defaultView);
    });

    it('should return undefined when selectedViewId matches no view', () => {
      const s = buildState({ '': buildSlice({ views: [view1], selectedViewId: 'nonexistent' }) });
      expect(getSelectedView()(s)).toBeUndefined();
    });
  });

  // ── getSelectedViewGridConfig ─────────────────────────────────────────────

  describe('getSelectedViewGridConfig', () => {
    it('should return the gridConfig of the selected view', () => {
      expect(getSelectedViewGridConfig()(state)).toEqual(view1.gridConfig);
    });

    it('should return undefined when no view is selected', () => {
      const s = buildState({ '': buildSlice({ views: [view1], selectedViewId: 'nonexistent' }) });
      expect(getSelectedViewGridConfig()(s)).toBeUndefined();
    });
  });

  // ── getIsApplicationSettingsGroupExists ───────────────────────────────────

  describe('getIsApplicationSettingsGroupExists', () => {
    it('should return true when the flag is set', () => {
      expect(getIsApplicationSettingsGroupExists()(state)).toBe(true);
    });

    it('should return undefined from the initial slice', () => {
      const s = buildState({ '': buildSlice() });
      expect(getIsApplicationSettingsGroupExists()(s)).toBeUndefined();
    });
  });

  // ── isGridViewUpdated ─────────────────────────────────────────────────────

  describe('isGridViewUpdated', () => {
    it('should return false by default', () => {
      expect(isGridViewUpdated()(state)).toBe(false);
    });

    it('should return true when the flag is set', () => {
      const s = buildState({ '': buildSlice({ gridViewUpdated: true }) });
      expect(isGridViewUpdated()(s)).toBe(true);
    });
  });

  // ── getViewById ───────────────────────────────────────────────────────────

  describe('getViewById', () => {
    it('should return the matching view from the default slot', () => {
      expect(getViewById(undefined, view2.id)(state)).toEqual(view2);
    });

    it('should return the defaultView when its id is queried', () => {
      expect(getViewById(undefined, defaultView.id)(state)).toEqual(defaultView);
    });

    it('should return undefined for an unknown id', () => {
      expect(getViewById(undefined, 'unknown')(state)).toBeUndefined();
    });

    it('should return the view from a named gridId slot', () => {
      const s = buildState({ 'my-grid': buildSlice({ views: [view2] }) });
      expect(getViewById('my-grid', view2.id)(s)).toEqual(view2);
    });
  });

  // ── getDefaultView ────────────────────────────────────────────────────────

  describe('getDefaultView', () => {
    it('should return the defaultView', () => {
      expect(getDefaultView()(state)).toEqual(defaultView);
    });

    it('should return undefined when no defaultView is set', () => {
      const s = buildState({ '': buildSlice() });
      expect(getDefaultView()(s)).toBeUndefined();
    });

    it('should return the defaultView for a named gridId', () => {
      const s = buildState({ 'my-grid': buildSlice({ defaultView }) });
      expect(getDefaultView('my-grid')(s)).toEqual(defaultView);
    });
  });
});
