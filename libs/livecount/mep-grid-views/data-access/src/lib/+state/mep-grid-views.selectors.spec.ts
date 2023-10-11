import { MepGridViewsPartialState, initialMepGridViewsState } from './mep-grid-views.reducer';
import { isPopupVisible, getViews, getSelectedView, getSelectedViewGridConfig, getIsApplicationSettingsGroupExists, getCreatedView, isGridViewUpdated, getDeletedView } from './mep-grid-views.selectors';

describe('MepGridViews Selectors', () => {
  let state: MepGridViewsPartialState;

  beforeEach(() => {
    state = {
      mepGridViews:{
        ...initialMepGridViewsState,
        views: [
          { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } },
          { id: '2', name: 'View 2', gridConfig: { columns: [], filters: [] } },
        ],
        selectedView: { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } },
        createdView: { id: '1', name: 'View 1', gridConfig: { columns: [], filters: [] } },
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
  
  it('should select getCreatedView', () => {
    const result = getCreatedView(state);
    expect(result).toEqual(state.mepGridViews.createdView);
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

  it('should select getDeletedView', () => {
    const result = getDeletedView(state);
    expect(result).toEqual(state.mepGridViews.deletedView);
  });
});