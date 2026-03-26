import { ViewsState, initialGridViewsState, gridViewsReducer } from './grid-views.reducer';
import * as GridViewsActions from './grid-views.actions';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

describe('gridViewsReducer', () => {
  const defaultView: View = { id: 'd-1', name: 'Default' };
  const view1: View = { id: '1', name: 'View 1' };
  const view2: View = { id: '2', name: 'View 2' };
  const views: View[] = [defaultView, view1, view2];

  it('should return the initial state', () => {
    const action = {} as any;
    const state = gridViewsReducer(undefined, action);

    expect(state).toEqual(initialGridViewsState);
  });

  it('should toggle create view dialog', () => {
    const action = GridViewsActions.showCreateViewDialog({ show: true });
    const state = gridViewsReducer(initialGridViewsState, action);

    expect(state.createViewPopupVisible).toBe(true);
  });

  it('should get all grid views success', () => {
    const action = GridViewsActions.getAllMepGridViewsSuccess({ views });
    const state = gridViewsReducer(initialGridViewsState, action);

    expect(state.views).toEqual(views);
  });

  it('should save grid view success', () => {
    const newView: View = { id: '3', name: 'View 3' };
    const action = GridViewsActions.saveMepGridViewSuccess({ view: newView });
    const state = gridViewsReducer(initialGridViewsState, action);

    expect(state.views).toEqual([newView]);
    expect(state.selectedViewId).toEqual(newView.id);
  });

  it('should update grid view success', () => {
    const updatedView: View = { id: '2', name: 'Updated View 2' };
    const action = GridViewsActions.updateMepGridViewSuccess({ view: updatedView });
    const state = gridViewsReducer({ ...initialGridViewsState, views }, action);

    expect(state.views).toEqual([defaultView, view1, updatedView]);
    expect(state.selectedViewId).toEqual(updatedView.id);
    expect(state.gridViewUpdated).toEqual(true);
  });

  it('should set selected view', () => {
    const action = GridViewsActions.setSelectedView({ view: view2 });
    const state = gridViewsReducer({ ...initialGridViewsState, views }, action);

    expect(state.selectedViewId).toEqual(view2.id);
  });

  it('should check if application settings group exists', () => {
    const action = GridViewsActions.checkAppSettingsGroupExists();
    const state = gridViewsReducer(initialGridViewsState, action);

    expect(state.isApplicationSettingsGroupExists).toBe(undefined);
  });

  describe('applicationSettingsGroupCheckSuccess action', () => {
    it('should update isApplicationSettingsGroupExists when exists is true', () => {
      const initialState: ViewsState = {
        ...initialGridViewsState,
        views: [{ id: 'view1', name: 'Test View' }],
        isApplicationSettingsGroupExists: undefined,
      };

      const action = GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: true });

      const resultState = gridViewsReducer(initialState, action);

      expect(resultState.isApplicationSettingsGroupExists).toBe(true);
      expect(resultState.views).toEqual([{ id: 'view1', name: 'Test View' }]);
      expect(resultState.views).toBe(initialState.views);
    });

    it('should update isApplicationSettingsGroupExists and clear views when exists is false', () => {
      const initialState: ViewsState = {
        ...initialGridViewsState,
        views: [
          { id: 'view1', name: 'First View' },
          { id: 'view2', name: 'Second View' },
        ],
        isApplicationSettingsGroupExists: undefined,
      };

      const action = GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: false });

      const resultState = gridViewsReducer(initialState, action);

      expect(resultState.isApplicationSettingsGroupExists).toBe(false);
      expect(resultState.views).toEqual([]);
    });
  });

  it('should set view updated flag on updateMepGridView action', () => {
    const action = GridViewsActions.updateMepGridView({ id: '1', propertyPath: '', value: {} });
    const state = gridViewsReducer({ ...initialGridViewsState }, action);

    expect(state.gridViewUpdated).toEqual(false);
  });

  it('should set IsGridUpdatedFlag', () => {
    const action = GridViewsActions.setIsGridUpdated({ isUpdated: true });
    const state = gridViewsReducer({ ...initialGridViewsState, views }, action);

    expect(state.gridViewUpdated).toEqual(true);
  });

  it('should set IsGridUpdated Flag to false on getAllMepGridViews action', () => {
    const action = GridViewsActions.getAllMepGridViews({ groupKey: 'groupKey' });
    const state = gridViewsReducer(initialGridViewsState, action);

    expect(state.gridViewUpdated).toEqual(false);
  });

  it('should delete selected view and set selected view as default on delete view success', () => {
    const action = GridViewsActions.deleteMepGridViewSuccess({ deletedView: view2 });
    const state = gridViewsReducer({ ...initialGridViewsState, views }, action);

    expect(state.views.length).toEqual(2);
    expect(state.selectedViewId).toEqual(defaultView.id);
  });

  describe('setDefaultView', () => {
    it('should set the default view', () => {
      const action = GridViewsActions.setDefaultView({ defaultView });
      const state = gridViewsReducer(initialGridViewsState, action);

      expect(state.defaultView).toEqual(defaultView);
    });
  });
});
