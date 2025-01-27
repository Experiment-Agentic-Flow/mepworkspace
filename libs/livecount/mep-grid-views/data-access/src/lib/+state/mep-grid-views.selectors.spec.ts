import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { MEP_GRID_VIEWS_FEATURE_KEY, MepGridViewsPartialState, initialMepGridViewsState } from './mep-grid-views.reducer';
import { isPopupVisible, getViews, getSelectedView, getSelectedViewGridConfig, getIsApplicationSettingsGroupExists, isGridViewUpdated, getViewById, getDefaultView } from './mep-grid-views.selectors';

describe('MepGridViews Selectors', () => {
  let state: MepGridViewsPartialState;
  const view1: View = { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } };
  const view2: View = { id: '2', name: 'View 2', gridConfig: { columns: [], filters: [] } };
  const defaultView: View = { id: '3', name: 'Default', gridConfig: { columns: [], filters: [] }, isDefaultView: true };

  beforeEach(() => {
    state = {
      mepGridViews:{
        ...initialMepGridViewsState,
        views: [ view1, view2 ],
        selectedViewId: view1.id,
        createViewPopupVisible: false,
        isApplicationSettingsGroupExists: true,
        gridViewUpdated: false,
        defaultView
      }   
    };
  });

  it('should select isPopupVisible', () => {
    const result = isPopupVisible(state);
    expect(result).toEqual(false);
  });

  describe('getViews', () => {
    it('should include the default view in the list if default view is present', () => {
      const result = getViews(state);
      expect(result).toEqual([defaultView, view1, view2]);
    });

    it('should NOT include the default view in the list if default view is NOT present', () => {
      const result = getViews({ ...state, mepGridViews: { ...state.mepGridViews, defaultView: undefined } });
      expect(result).toEqual([view1, view2]);
    });
  });

  it('should select getSelectedView', () => {
    const result = getSelectedView(state);
    expect(result).toEqual(view1);
  });

  it('should select getSelectedViewGridConfig', () => {
    const result = getSelectedViewGridConfig(state);
    expect(result).toEqual(view1.gridConfig);
  });

  it('should select getIsApplicationSettingsGroupExists', () => {
    const result = getIsApplicationSettingsGroupExists(state);
    expect(result).toEqual(true);
  });

  it('should get isGridViewUpdated flag', () => {
    const result = isGridViewUpdated(state);
    expect(result).toBeFalsy();
  });

  it('getViewById should return the expected view', () => {
    const selector = getViewById(view2.id);
    expect(selector(state)).toEqual(view2);
  });

  it('getDefaultView should return the default view', () => {
    expect(getDefaultView(state)).toEqual(defaultView);
  });
});