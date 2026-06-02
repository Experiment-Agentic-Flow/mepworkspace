import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, of, ReplaySubject } from 'rxjs';
import * as GridViewsActions from './grid-views.actions';
import { GridViewsFacade } from './grid-views.facade';
import { GridViewsPartialState } from './grid-views.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('GridViewsFacade', () => {
  let store: MockStore<GridViewsPartialState>;
  let actions$: Observable<any>;
  let actionsSubject: ReplaySubject<any>;

  beforeEach(() => {
    jest.resetAllMocks();
    actionsSubject = new ReplaySubject<any>(1);
    actions$ = actionsSubject.asObservable();

    TestBed.configureTestingModule({
      providers: [GridViewsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<GridViewsPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation();
    jest.spyOn(store, 'select').mockReturnValue(of({}));
  });

  // ── Observable methods ────────────────────────────────────────────────────

  describe('views$', () => {
    it('should call store.select with no gridId', (done) => {
      const mockViews: View[] = [{ id: '1', name: 'View1', gridConfig: [] }];
      jest.spyOn(store, 'select').mockReturnValue(of(mockViews));
      TestBed.inject(GridViewsFacade)
        .views$()
        .subscribe((views) => {
          expect(views).toEqual(mockViews);
          done();
        });
    });

    it('should call store.select with a named gridId', (done) => {
      const mockViews: View[] = [{ id: '1', name: 'View1', gridConfig: [] }];
      jest.spyOn(store, 'select').mockReturnValue(of(mockViews));
      TestBed.inject(GridViewsFacade)
        .views$('my-grid')
        .subscribe((views) => {
          expect(views).toEqual(mockViews);
          done();
        });
    });
  });

  describe('selectedView$', () => {
    it('should call store.select with no gridId', (done) => {
      const mockView: View = { id: '1', name: 'View1', gridConfig: [] };
      jest.spyOn(store, 'select').mockReturnValue(of(mockView));
      TestBed.inject(GridViewsFacade)
        .selectedView$()
        .subscribe((view) => {
          expect(view).toEqual(mockView);
          done();
        });
    });

    it('should call store.select with a named gridId', (done) => {
      const mockView: View = { id: '1', name: 'View1', gridConfig: [] };
      jest.spyOn(store, 'select').mockReturnValue(of(mockView));
      TestBed.inject(GridViewsFacade)
        .selectedView$('my-grid')
        .subscribe((view) => {
          expect(view).toEqual(mockView);
          done();
        });
    });
  });

  describe('isGridViewUpdated$', () => {
    it('should call store.select with no gridId', (done) => {
      jest.spyOn(store, 'select').mockReturnValue(of(true));
      TestBed.inject(GridViewsFacade)
        .isGridViewUpdated$()
        .subscribe((val) => {
          expect(val).toBe(true);
          done();
        });
    });
  });

  describe('isApplicationSettingsGroupExists$', () => {
    it('should call store.select with no gridId', (done) => {
      jest.spyOn(store, 'select').mockReturnValue(of(true));
      TestBed.inject(GridViewsFacade)
        .isApplicationSettingsGroupExists$()
        .subscribe((val) => {
          expect(val).toBe(true);
          done();
        });
    });
  });

  describe('selectedViewSignal', () => {
    it('should return a signal with the current selected view for no gridId', () => {
      const mockView: View = { id: '1', name: 'View1', gridConfig: [] };
      jest.spyOn(store, 'select').mockReturnValue(of(mockView));
      const sig = TestBed.runInInjectionContext(() => TestBed.inject(GridViewsFacade).selectedViewSignal());
      expect(sig()).toEqual(mockView);
    });

    it('should return a signal with the current selected view for a named gridId', () => {
      const mockView: View = { id: '2', name: 'View2', gridConfig: [] };
      jest.spyOn(store, 'select').mockReturnValue(of(mockView));
      const sig = TestBed.runInInjectionContext(() => TestBed.inject(GridViewsFacade).selectedViewSignal('my-grid'));
      expect(sig()).toEqual(mockView);
    });
  });

  describe('isGridViewUpdatedSignal', () => {
    it('should return a signal reflecting the updated flag for no gridId', () => {
      jest.spyOn(store, 'select').mockReturnValue(of(true));
      const sig = TestBed.runInInjectionContext(() => TestBed.inject(GridViewsFacade).isGridViewUpdatedSignal());
      expect(sig()).toBe(true);
    });
  });

  // ── loadSelectedViewGridConfig ────────────────────────────────────────────

  describe('loadSelectedViewGridConfig', () => {
    it('should resolve with the grid config from the store when no gridId is provided', async () => {
      // Arrange
      const mockGridConfig = [{ id: 'testId', name: 'testName', type: 'testType' }];
      jest.spyOn(store, 'select').mockReturnValue(of(mockGridConfig));

      // Act
      const result = await TestBed.inject(GridViewsFacade).loadSelectedViewGridConfig();

      // Assert
      expect(result).toEqual(mockGridConfig);
    });

    it('should resolve with the grid config when a named gridId is provided', async () => {
      // Arrange
      const mockGridConfig = { columns: ['a'] };
      jest.spyOn(store, 'select').mockReturnValue(of(mockGridConfig));

      // Act
      const result = await TestBed.inject(GridViewsFacade).loadSelectedViewGridConfig('bid-breakdown');

      // Assert
      expect(result).toEqual(mockGridConfig);
    });
  });

  // ── showCreateViewDialog ──────────────────────────────────────────────────

  it('should dispatch showCreateViewDialog action', () => {
    TestBed.inject(GridViewsFacade).showCreateViewDialog(true);

    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.showCreateViewDialog({ show: true }));
  });

  // ── getAllGridViews ────────────────────────────────────────────────────────

  describe('getAllGridViews', () => {
    it('should dispatch with gridId=undefined when no argument is provided', () => {
      TestBed.inject(GridViewsFacade).getAllGridViews();

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.getAllGridViews({ gridId: undefined }));
    });

    it('should dispatch with the provided gridId', () => {
      TestBed.inject(GridViewsFacade).getAllGridViews('my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.getAllGridViews({ gridId: 'my-grid' }));
    });
  });

  // ── saveGridView ──────────────────────────────────────────────────────────

  describe('saveGridView', () => {
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };

    it('should dispatch with view and gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).saveGridView(view);

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.saveGridView({ gridId: undefined, view }));
    });

    it('should dispatch with view and named gridId', () => {
      TestBed.inject(GridViewsFacade).saveGridView(view, 'bid-grid');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.saveGridView({ gridId: 'bid-grid', view }));
    });
  });

  // ── getGridViewById ───────────────────────────────────────────────────────

  describe('getGridViewById', () => {
    it('should dispatch with id and gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).getGridViewById('testId');

      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.getGridViewById({ gridId: undefined, id: 'testId' })
      );
    });

    it('should dispatch with id and named gridId', () => {
      TestBed.inject(GridViewsFacade).getGridViewById('testId', 'my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.getGridViewById({ gridId: 'my-grid', id: 'testId' })
      );
    });
  });

  // ── updateGridView ────────────────────────────────────────────────────────

  describe('updateGridView', () => {
    it('should dispatch with params and gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).updateGridView('testId', 'testPath', 'testValue');

      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.updateGridView({
          gridId: undefined,
          id: 'testId',
          propertyPath: 'testPath',
          value: 'testValue',
        })
      );
    });

    it('should dispatch with params and named gridId', () => {
      TestBed.inject(GridViewsFacade).updateGridView('testId', 'testPath', 'testValue', 'my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.updateGridView({
          gridId: 'my-grid',
          id: 'testId',
          propertyPath: 'testPath',
          value: 'testValue',
        })
      );
    });
  });

  // ── deleteGridView ────────────────────────────────────────────────────────

  describe('deleteGridView', () => {
    it('should dispatch with id and gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).deleteGridView('testId');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.deleteGridView({ gridId: undefined, id: 'testId' }));
    });

    it('should dispatch with id and named gridId', () => {
      TestBed.inject(GridViewsFacade).deleteGridView('testId', 'my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.deleteGridView({ gridId: 'my-grid', id: 'testId' }));
    });
  });

  // ── setSelectedView ───────────────────────────────────────────────────────

  describe('setSelectedView', () => {
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };

    it('should dispatch with view and gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).setSelectedView(view);

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setSelectedView({ gridId: undefined, view }));
    });

    it('should dispatch with view and named gridId', () => {
      TestBed.inject(GridViewsFacade).setSelectedView(view, 'my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setSelectedView({ gridId: 'my-grid', view }));
    });
  });

  // ── checkApplicationSettingsGroupExists ──────────────────────────────────

  describe('checkApplicationSettingsGroupExists', () => {
    it('should dispatch with gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).checkApplicationSettingsGroupExists();

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.checkAppSettingsGroupExists({ gridId: undefined }));
    });

    it('should dispatch with named gridId', () => {
      TestBed.inject(GridViewsFacade).checkApplicationSettingsGroupExists('my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.checkAppSettingsGroupExists({ gridId: 'my-grid' }));
    });
  });

  // ── setIsGridUpdated ──────────────────────────────────────────────────────

  describe('setIsGridUpdated', () => {
    it('should dispatch with isUpdated=true and gridId=undefined', () => {
      TestBed.inject(GridViewsFacade).setIsGridUpdated(true);

      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.setIsGridUpdated({ gridId: undefined, isUpdated: true })
      );
    });

    it('should dispatch with isUpdated=false and named gridId', () => {
      TestBed.inject(GridViewsFacade).setIsGridUpdated(false, 'my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.setIsGridUpdated({ gridId: 'my-grid', isUpdated: false })
      );
    });
  });

  // ── setDefaultView ────────────────────────────────────────────────────────

  describe('setDefaultView', () => {
    it('should dispatch with defaultView and gridId=undefined', () => {
      const defaultView: View = { id: '1', name: 'default', gridConfig: [], isDefaultView: true };
      TestBed.inject(GridViewsFacade).setDefaultView(defaultView);

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setDefaultView({ gridId: undefined, defaultView }));
    });

    it('should dispatch with defaultView and named gridId', () => {
      const defaultView: View = { id: '1', name: 'default', gridConfig: [], isDefaultView: true };
      TestBed.inject(GridViewsFacade).setDefaultView(defaultView, 'my-grid');

      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setDefaultView({ gridId: 'my-grid', defaultView }));
    });
  });

  // ── Event streams ─────────────────────────────────────────────────────────

  describe('saveGridViewSuccessEvent$', () => {
    it('should emit only for matching gridId and map to the view', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
      const emissions: View[] = [];
      facade.saveGridViewSuccessEvent$(undefined).subscribe((v) => emissions.push(v));

      // Act
      actionsSubject.next(GridViewsActions.saveGridViewSuccess({ gridId: undefined, view: mockView }));
      actionsSubject.next(GridViewsActions.saveGridViewSuccess({ gridId: 'other', view: mockView })); // should be filtered out

      // Assert
      expect(emissions.length).toBe(1);
      expect(emissions[0]).toEqual(mockView);
    });
  });

  describe('deleteGridViewSuccessEvent$', () => {
    it('should emit only for matching gridId and map to the deleted view', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
      const emissions: View[] = [];
      facade.deleteGridViewSuccessEvent$('my-grid').subscribe((v) => emissions.push(v));

      // Act
      actionsSubject.next(GridViewsActions.deleteGridViewSuccess({ gridId: 'my-grid', deletedView: mockView }));
      actionsSubject.next(GridViewsActions.deleteGridViewSuccess({ gridId: 'other', deletedView: mockView })); // filtered

      // Assert
      expect(emissions.length).toBe(1);
      expect(emissions[0]).toEqual(mockView);
    });
  });

  describe('updateGridViewSuccessEvent$', () => {
    it('should emit when updateGridViewSuccess is dispatched for the matching gridId', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const emissions: unknown[] = [];
      facade.updateGridViewSuccessEvent$(undefined).subscribe((e) => emissions.push(e));

      // Act
      actionsSubject.next(
        GridViewsActions.updateGridViewSuccess({
          gridId: undefined,
          view: { id: 'testId', name: 'testName', gridConfig: [] },
        })
      );
      actionsSubject.next(
        GridViewsActions.updateGridViewSuccess({
          gridId: 'other',
          view: { id: 'testId', name: 'testName', gridConfig: [] },
        })
      );

      // Assert
      expect(emissions.length).toBe(1);
    });
  });

  describe('gridViewSaveFailureEvent$', () => {
    it('should emit when updateGridViewFailure is dispatched for the matching gridId', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const emissions: unknown[] = [];
      facade.gridViewSaveFailureEvent$(undefined).subscribe((e) => emissions.push(e));

      // Act
      actionsSubject.next(GridViewsActions.updateGridViewFailure({ gridId: undefined, error: 'err' }));
      actionsSubject.next(GridViewsActions.updateGridViewFailure({ gridId: 'other', error: 'err' })); // filtered

      // Assert
      expect(emissions.length).toBe(1);
    });

    it('should emit when saveGridViewFailure is dispatched for the matching gridId', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const emissions: unknown[] = [];
      facade.gridViewSaveFailureEvent$(undefined).subscribe((e) => emissions.push(e));

      // Act
      actionsSubject.next(GridViewsActions.saveGridViewFailure({ gridId: undefined, error: 'err' }));

      // Assert
      expect(emissions.length).toBe(1);
    });
  });

  // ── setGridEdited ─────────────────────────────────────────────────────────

  describe('setGridEdited', () => {
    it('should update isGridEdited signal when set to true', () => {
      const facade = TestBed.inject(GridViewsFacade);

      expect(facade.isGridEdited()).toBe(false);
      facade.setGridEdited(true);
      expect(facade.isGridEdited()).toBe(true);
    });

    it('should update isGridEdited signal when set to false', () => {
      const facade = TestBed.inject(GridViewsFacade);
      facade.setGridEdited(true);
      facade.setGridEdited(false);

      expect(facade.isGridEdited()).toBe(false);
    });
  });
});
