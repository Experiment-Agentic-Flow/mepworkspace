import {
  GridViewsSlice,
  ViewsState,
  initialGridViewsSlice,
  initialGridViewsState,
  gridViewsReducer,
} from './grid-views.reducer';
import * as GridViewsActions from './grid-views.actions';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

describe('gridViewsReducer', () => {
  const defaultView: View = { id: 'd-1', name: 'Default' };
  const view1: View = { id: '1', name: 'View 1' };
  const view2: View = { id: '2', name: 'View 2' };

  // Builds a ViewsState with a single grid slice under the given key ('' = default backward-compat slot)
  const withSlice = (slice: Partial<GridViewsSlice>, gridId = ''): ViewsState => ({
    ...initialGridViewsState,
    grids: { [gridId]: { ...initialGridViewsSlice, ...slice } },
  });

  // Reads the slice for the given key from state
  const getSlice = (state: ViewsState, gridId = '') => state.grids[gridId];

  it('should return the initial state', () => {
    const action = {} as any;
    const state = gridViewsReducer(undefined, action);

    expect(state).toEqual(initialGridViewsState);
  });

  describe('showCreateViewDialog', () => {
    it('should set createViewPopupVisible to true', () => {
      const action = GridViewsActions.showCreateViewDialog({ show: true });
      const state = gridViewsReducer(initialGridViewsState, action);

      expect(state.createViewPopupVisible).toBe(true);
    });

    it('should set createViewPopupVisible to false', () => {
      const action = GridViewsActions.showCreateViewDialog({ show: false });
      const state = gridViewsReducer({ ...initialGridViewsState, createViewPopupVisible: true }, action);

      expect(state.createViewPopupVisible).toBe(false);
    });
  });

  describe('getAllGridViews', () => {
    it('should reset gridViewUpdated to false in the default slot', () => {
      // Arrange
      const initial = withSlice({ gridViewUpdated: true });

      // Act
      const state = gridViewsReducer(initial, GridViewsActions.getAllGridViews({ gridId: undefined }));

      // Assert
      expect(getSlice(state).gridViewUpdated).toBe(false);
    });

    it('should reset gridViewUpdated to false in a named gridId slot', () => {
      // Arrange
      const initial = withSlice({ gridViewUpdated: true }, 'my-grid');

      // Act
      const state = gridViewsReducer(initial, GridViewsActions.getAllGridViews({ gridId: 'my-grid' }));

      // Assert
      expect(getSlice(state, 'my-grid').gridViewUpdated).toBe(false);
    });
  });

  describe('getAllGridViewsSuccess', () => {
    it('should set views in the default slot when gridId is undefined', () => {
      const action = GridViewsActions.getAllGridViewsSuccess({ gridId: undefined, views: [view1, view2] });
      const state = gridViewsReducer(initialGridViewsState, action);

      expect(getSlice(state).views).toEqual([view1, view2]);
    });

    it('should set views in a named gridId slot', () => {
      const action = GridViewsActions.getAllGridViewsSuccess({ gridId: 'bid-grid', views: [view2] });
      const state = gridViewsReducer(initialGridViewsState, action);

      expect(getSlice(state, 'bid-grid').views).toEqual([view2]);
    });

    it('should not affect other gridId slots', () => {
      // Arrange
      const initial = withSlice({ views: [view1] }, 'other-grid');

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.getAllGridViewsSuccess({ gridId: 'bid-grid', views: [view2] })
      );

      // Assert
      expect(getSlice(state, 'other-grid').views).toEqual([view1]);
    });
  });

  describe('saveGridViewSuccess', () => {
    it('should append view and set selectedViewId in the default slot', () => {
      const action = GridViewsActions.saveGridViewSuccess({ gridId: undefined, view: view1 });
      const state = gridViewsReducer(initialGridViewsState, action);

      expect(getSlice(state).views).toEqual([view1]);
      expect(getSlice(state).selectedViewId).toBe(view1.id);
    });

    it('should append view and set selectedViewId in a named slot', () => {
      const action = GridViewsActions.saveGridViewSuccess({ gridId: 'bid-grid', view: view2 });
      const state = gridViewsReducer(initialGridViewsState, action);

      expect(getSlice(state, 'bid-grid').views).toEqual([view2]);
      expect(getSlice(state, 'bid-grid').selectedViewId).toBe(view2.id);
    });
  });

  describe('updateGridView', () => {
    it('should reset gridViewUpdated to false', () => {
      // Arrange
      const initial = withSlice({ gridViewUpdated: true });

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.updateGridView({ gridId: undefined, id: '1', propertyPath: '', value: {} })
      );

      // Assert
      expect(getSlice(state).gridViewUpdated).toBe(false);
    });
  });

  describe('updateGridViewSuccess', () => {
    it('should replace the updated view, update selectedViewId and set gridViewUpdated=true', () => {
      // Arrange
      const updatedView: View = { id: '2', name: 'Updated View 2' };
      const initial = withSlice({ views: [view1, view2] });

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.updateGridViewSuccess({ gridId: undefined, view: updatedView })
      );

      // Assert
      expect(getSlice(state).views).toEqual([view1, updatedView]);
      expect(getSlice(state).selectedViewId).toBe(updatedView.id);
      expect(getSlice(state).gridViewUpdated).toBe(true);
    });

    it('should only update the targeted gridId slot', () => {
      // Arrange
      const updatedView: View = { id: '1', name: 'Updated' };
      const initial: ViewsState = {
        ...initialGridViewsState,
        grids: {
          '': { ...initialGridViewsSlice, views: [view1] },
          'my-grid': { ...initialGridViewsSlice, views: [view1] },
        },
      };

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.updateGridViewSuccess({ gridId: 'my-grid', view: updatedView })
      );

      // Assert
      expect(getSlice(state, 'my-grid').views[0].name).toBe('Updated');
      expect(getSlice(state).views[0].name).toBe('View 1'); // untouched
    });
  });

  describe('setSelectedView', () => {
    it('should update selectedViewId in the default slot', () => {
      const initial = withSlice({ views: [view1, view2] });
      const state = gridViewsReducer(initial, GridViewsActions.setSelectedView({ gridId: undefined, view: view2 }));

      expect(getSlice(state).selectedViewId).toBe(view2.id);
    });

    it('should update selectedViewId in a named slot', () => {
      const initial = withSlice({ views: [view1, view2] }, 'my-grid');
      const state = gridViewsReducer(initial, GridViewsActions.setSelectedView({ gridId: 'my-grid', view: view2 }));

      expect(getSlice(state, 'my-grid').selectedViewId).toBe(view2.id);
    });
  });

  describe('checkAppSettingsGroupExists', () => {
    it('should reset isApplicationSettingsGroupExists to undefined', () => {
      // Arrange
      const initial = withSlice({ isApplicationSettingsGroupExists: true });

      // Act
      const state = gridViewsReducer(initial, GridViewsActions.checkAppSettingsGroupExists({ gridId: undefined }));

      // Assert
      expect(getSlice(state).isApplicationSettingsGroupExists).toBeUndefined();
    });
  });

  describe('applicationSettingsGroupCheckSuccess', () => {
    it('should set isApplicationSettingsGroupExists=true and preserve views when exists is true', () => {
      // Arrange
      const initial = withSlice({ views: [view1], isApplicationSettingsGroupExists: undefined });

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.applicationSettingsGroupCheckSuccess({ gridId: undefined, isExists: true })
      );

      // Assert
      expect(getSlice(state).isApplicationSettingsGroupExists).toBe(true);
      expect(getSlice(state).views).toEqual([view1]);
    });

    it('should set isApplicationSettingsGroupExists=false and clear views when exists is false', () => {
      // Arrange
      const initial = withSlice({ views: [view1, view2], isApplicationSettingsGroupExists: undefined });

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.applicationSettingsGroupCheckSuccess({ gridId: undefined, isExists: false })
      );

      // Assert
      expect(getSlice(state).isApplicationSettingsGroupExists).toBe(false);
      expect(getSlice(state).views).toEqual([]);
    });
  });

  describe('setIsGridUpdated', () => {
    it('should set gridViewUpdated to true', () => {
      const state = gridViewsReducer(
        initialGridViewsState,
        GridViewsActions.setIsGridUpdated({ gridId: undefined, isUpdated: true })
      );

      expect(getSlice(state).gridViewUpdated).toBe(true);
    });

    it('should set gridViewUpdated to false', () => {
      const initial = withSlice({ gridViewUpdated: true });
      const state = gridViewsReducer(
        initial,
        GridViewsActions.setIsGridUpdated({ gridId: undefined, isUpdated: false })
      );

      expect(getSlice(state).gridViewUpdated).toBe(false);
    });
  });

  describe('deleteGridViewSuccess', () => {
    it('should remove the deleted view and fall back to defaultView as selectedViewId', () => {
      // Arrange
      const initial = withSlice({ views: [view1, view2], defaultView });

      // Act
      const state = gridViewsReducer(
        initial,
        GridViewsActions.deleteGridViewSuccess({ gridId: undefined, deletedView: view2 })
      );

      // Assert
      expect(getSlice(state).views).toEqual([view1]);
      expect(getSlice(state).selectedViewId).toBe(defaultView.id);
    });

    it('should fall back to the first remaining view when no defaultView is present', () => {
      const initial = withSlice({ views: [view1, view2] });
      const state = gridViewsReducer(
        initial,
        GridViewsActions.deleteGridViewSuccess({ gridId: undefined, deletedView: view1 })
      );

      expect(getSlice(state).selectedViewId).toBe(view2.id);
    });

    it('should set selectedViewId to empty string when no views remain and no defaultView', () => {
      const initial = withSlice({ views: [view1] });
      const state = gridViewsReducer(
        initial,
        GridViewsActions.deleteGridViewSuccess({ gridId: undefined, deletedView: view1 })
      );

      expect(getSlice(state).selectedViewId).toBe('');
    });
  });

  describe('setDefaultView', () => {
    it('should set the defaultView in the default slot', () => {
      const state = gridViewsReducer(
        initialGridViewsState,
        GridViewsActions.setDefaultView({ gridId: undefined, defaultView })
      );

      expect(getSlice(state).defaultView).toEqual(defaultView);
    });

    it('should set the defaultView in a named slot without affecting other slots', () => {
      // Arrange
      const initial = withSlice({ views: [view1] }); // default '' slot exists

      // Act
      const state = gridViewsReducer(initial, GridViewsActions.setDefaultView({ gridId: 'my-grid', defaultView }));

      // Assert
      expect(getSlice(state, 'my-grid').defaultView).toEqual(defaultView);
      expect(getSlice(state).defaultView).toBeUndefined(); // '' slot untouched
    });
  });
});
