import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { MepGridViewsPartialState, initialMepGridViewsState } from './mep-grid-views.reducer';
import { isPopupVisible, getViews, getSelectedView, getSelectedViewGridConfig, getIsApplicationSettingsGroupExists, isGridViewUpdated, getViewById } from './mep-grid-views.selectors';

describe('MepGridViews Selectors', () => {
  let state: MepGridViewsPartialState;
  const view1: View = { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } };
  const view2: View = { id: '2', name: 'View 2', gridConfig: { columns: [], filters: [] } };

  beforeEach(() => {
    state = {
      mepGridViews:{
        ...initialMepGridViewsState,
        views: [ view1, view2 ],
        selectedView: { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } },
        createViewPopupVisible: false,
        isApplicationSettingsGroupExists: true,
        gridViewUpdated: false
      }   
    };
  });

  it('should select isPopupVisible', () => {
    const result = isPopupVisible(state);
    expect(result).toEqual(false);
  });

  it('should select getViews', () => {
    const result = getViews(state);
    expect(result).toEqual(state.mepGridViews.views);
  });

  it('should select getSelectedView', () => {
    const result = getSelectedView(state);
    expect(result).toEqual(state.mepGridViews.selectedView);
  });

  it('should select getSelectedViewGridConfig', () => {
    const result = getSelectedViewGridConfig(state);
    expect(result).toEqual(state.mepGridViews.selectedView?.gridConfig);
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
});