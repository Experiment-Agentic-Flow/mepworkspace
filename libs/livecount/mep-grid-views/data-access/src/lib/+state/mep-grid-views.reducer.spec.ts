import { ViewsState, initialMepGridViewsState, mepGridViewsReducer } from './mep-grid-views.reducer';
import * as MepGridViewsActions from './mep-grid-views.actions';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

describe('mepGridViewsReducer', () => {
  const defaultView: View = { id: 'd-1', name: 'Default' };
  const view1: View = { id: '1', name: 'View 1' };
  const view2: View = { id: '2', name: 'View 2' };
  const views: View[] = [defaultView, view1, view2];

  it('should return the initial state', () => {
    const action = {} as any;
    const state = mepGridViewsReducer(undefined, action);

    expect(state).toEqual(initialMepGridViewsState);
  });

  it('should toggle create view dialog', () => {
    const action = MepGridViewsActions.showCreateViewDialog({ show: true });
    const state = mepGridViewsReducer(initialMepGridViewsState, action);

    expect(state.createViewPopupVisible).toBe(true);
  });

  it('should get all MEP grid views success', () => {
    const action = MepGridViewsActions.getAllMepGridViewsSuccess({ views });
    const state = mepGridViewsReducer(initialMepGridViewsState, action);

    expect(state.views).toEqual(views);
  });

  it('should save MEP grid view success', () => {
    const newView: View = { id: '3', name: 'View 3' };
    const action = MepGridViewsActions.saveMepGridViewSuccess({ view: newView });
    const state = mepGridViewsReducer(initialMepGridViewsState, action);

    expect(state.views).toEqual([newView]);
    expect(state.selectedViewId).toEqual(newView.id);
  });

  it('should update MEP grid view success', () => {
    const updatedView: View = { id: '2', name: 'Updated View 2' };
    const action = MepGridViewsActions.updateMepGridViewSuccess({ view: updatedView });
    const state = mepGridViewsReducer({ ...initialMepGridViewsState, views }, action);

    expect(state.views).toEqual([defaultView, view1, updatedView]);
    expect(state.selectedViewId).toEqual(updatedView.id);
    expect(state.gridViewUpdated).toEqual(true);
  });

  it('should set selected view', () => {
    const action = MepGridViewsActions.setSelectedView({ view: view2 });
    const state = mepGridViewsReducer({ ...initialMepGridViewsState, views }, action);

    expect(state.selectedViewId).toEqual(view2.id);
  });

  it('should check if application settings group exists', () => {
    const action = MepGridViewsActions.checkIsApplicationSettingsGroupExists();
    const state = mepGridViewsReducer(initialMepGridViewsState, action);

    expect(state.isApplicationSettingsGroupExists).toBe(undefined);
  });

  describe('checkIsApplicationSettingsGroupExistsSuccess action', () => {
    it('should update isApplicationSettingsGroupExists when exists is true', () => {
      // Arrange
      const initialState: ViewsState = {
        ...initialMepGridViewsState,
        views: [{ id: 'view1', name: 'Test View' }],
        isApplicationSettingsGroupExists: undefined,
      };

      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: true });

      // Act
      const resultState = mepGridViewsReducer(initialState, action);

      // Assert
      expect(resultState.isApplicationSettingsGroupExists).toBe(true);
      expect(resultState.views).toEqual([{ id: 'view1', name: 'Test View' }]);
      expect(resultState.views).toBe(initialState.views); // Should preserve reference if exists is true
    });

    it('should update isApplicationSettingsGroupExists and clear views when exists is false', () => {
      // Arrange
      const initialState: ViewsState = {
        ...initialMepGridViewsState,
        views: [
          { id: 'view1', name: 'First View' },
          { id: 'view2', name: 'Second View' },
        ],
        isApplicationSettingsGroupExists: undefined,
      };

      const action = MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: false });

      // Act
      const resultState = mepGridViewsReducer(initialState, action);

      // Assert
      expect(resultState.isApplicationSettingsGroupExists).toBe(false);
      expect(resultState.views).toEqual([]);
    });
  });

  it('should set view updated flag on updateMepGridView action', () => {
    const action = MepGridViewsActions.updateMepGridView({id: '1', propertyPath: '', value: {}});
    const state = mepGridViewsReducer({ ...initialMepGridViewsState }, action);

    expect(state.gridViewUpdated).toEqual(false);
  });

  it('should set IsGridUpdatedFlag', () => {
    const action = MepGridViewsActions.setIsGridUpdated({ isUpdated: true });
    const state = mepGridViewsReducer({ ...initialMepGridViewsState, views }, action);

    expect(state.gridViewUpdated).toEqual(true);
  });

  it('should set IsGridUpdated Flag to false on getAllMepGridViews action', () => {
    const action = MepGridViewsActions.getAllMepGridViews({ groupKey: 'groupKey' });
    const state = mepGridViewsReducer(initialMepGridViewsState, action);

    expect(state.gridViewUpdated).toEqual(false);
  });

  it('should delete selected view and set selected view as default on delete view success', () => {
    const action = MepGridViewsActions.deleteMepGridViewSuccess({ deletedView: view2 });
    const state = mepGridViewsReducer({ ...initialMepGridViewsState, views }, action);

    expect(state.views.length).toEqual(2);
    expect(state.selectedViewId).toEqual(defaultView.id);
  });

  describe('setDefaultView', () => {
    it('should set the sent view as the default view', () => {
      const action = MepGridViewsActions.setDefaultView({ defaultView });
      const state = mepGridViewsReducer({ ...initialMepGridViewsState, views }, action);

      expect(state.defaultView).toEqual(defaultView);
    });
  })
});