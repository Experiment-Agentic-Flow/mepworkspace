import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, of, ReplaySubject } from 'rxjs';
import * as GridViewsActions from './grid-views.actions';
import * as GridViewsSelectors from './grid-views.selectors';
import { GridViewsFacade } from './grid-views.facade';
import { GridViewsPartialState } from './grid-views.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('GridViewsFacade', () => {
  let store: MockStore<GridViewsPartialState>;
  let actions$: Observable<any>;
  let actionsSubject: ReplaySubject<any>;

  beforeEach(() => {
    actionsSubject = new ReplaySubject<any>(1);
    actions$ = actionsSubject.asObservable();

    TestBed.configureTestingModule({
      providers: [GridViewsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<GridViewsPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation();
    jest.spyOn(store, 'select').mockImplementation(() => of({}));
  });

  it('should load selected view grid config', async () => {
    const mockGridConfig = [{ id: 'testId', name: 'testName', type: 'testType' }];
    jest.spyOn(store, 'select').mockImplementation((selector: any) => {
      if (selector === GridViewsSelectors.getSelectedViewGridConfig) {
        return of(mockGridConfig);
      }

      return of({});
    });

    const facade = TestBed.inject(GridViewsFacade);
    const result = await facade.loadSelectedViewGridConfig();

    expect(result).toEqual(mockGridConfig);
  });

  it('should dispatch showCreateViewDialog action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const show = true;
    facade.showCreateViewDialog(show);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.showCreateViewDialog({ show }));
  });

  it('should dispatch getAllMepGridViews action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const groupKey = 'testGroupKey';
    facade.getAllGridViews(groupKey);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.getAllGridViews({ groupKey }));
  });

  it('should dispatch saveMepGridView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };
    facade.saveGridView(view);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.saveGridView({ view }));
  });

  it('should dispatch getMepGridViewById action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const id = 'testId';
    facade.getGridViewById(id);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.getGridViewById({ id }));
  });

  it('should dispatch updateMepGridView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const id = 'testId';
    const propertyPath = 'testPropertyPath';
    const value = 'testValue';
    facade.updateGridView(id, propertyPath, value);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.updateGridView({ id, propertyPath, value }));
  });

  it('should dispatch deleteMepGridView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const id = 'testId';
    facade.deleteGridView(id);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.deleteGridView({ id }));
  });

  it('should dispatch setSelectedView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };
    facade.setSelectedView(view);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setSelectedView({ view }));
  });

  it('should dispatch checkAppSettingsGroupExists action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    facade.checkApplicationSettingsGroupExists();
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.checkAppSettingsGroupExists());
  });

  it('should dispatch setIsGridUpdated action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    facade.setIsGridUpdated(true);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setIsGridUpdated({ isUpdated: true }));
  });

  it('should emit saveMepGridViewSuccessEvent$', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
    const mockAction = GridViewsActions.saveGridViewSuccess({ view: mockView });
    actionsSubject.next(mockAction);

    facade.saveGridViewSuccessEvent$.subscribe((action) => {
      expect(action).toEqual(mockAction.view);
    });
  });

  it('should emit deleteMepGridViewSuccessEvent$', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
    const mockAction = GridViewsActions.deleteGridViewSuccess({ deletedView: mockView });
    actionsSubject.next(mockAction);

    facade.deleteGridViewSuccessEvent$.subscribe((action) => {
      expect(action).toEqual(mockAction.deletedView);
    });
  });

  describe('updateGridViewSuccessEvent$', () => {
    it('should emit when updateGridViewSuccess is dispatched', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const emissions: unknown[] = [];
      facade.updateGridViewSuccessEvent$.subscribe(e => emissions.push(e));

      // Act
      actionsSubject.next(GridViewsActions.updateGridViewSuccess({ view: { id: 'testId', name: 'testName', gridConfig: [] } }));

      // Assert
      expect(emissions.length).toBe(1);
    });
  });

  describe('updateGridViewFailureEvent$', () => {
    it('should emit when updateGridViewFailure is dispatched', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const emissions: unknown[] = [];
      facade.updateGridViewFailureEvent$.subscribe(e => emissions.push(e));

      // Act
      actionsSubject.next(GridViewsActions.updateGridViewFailure({ error: 'err' }));

      // Assert
      expect(emissions.length).toBe(1);
    });
  });

  describe('saveGridViewFailureEvent$', () => {
    it('should emit when saveGridViewFailure is dispatched', () => {
      // Arrange
      const facade = TestBed.inject(GridViewsFacade);
      const emissions: unknown[] = [];
      facade.saveGridViewFailureEvent$.subscribe(e => emissions.push(e));

      // Act
      actionsSubject.next(GridViewsActions.saveGridViewFailure({ error: 'err' }));

      // Assert
      expect(emissions.length).toBe(1);
    });
  });

  describe('setDefaultView', () => {
    it('should dispatch setDefaultView action', () => {
      const facade = TestBed.inject(GridViewsFacade);
      const defaultView: View = { id: '1', name: 'default', gridConfig: [], isDefaultView: true };
      facade.setDefaultView(defaultView);
      expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setDefaultView({ defaultView }));
    });
  });

  describe('setGridEdited', () => {
    it('should update isGridEdited signal', () => {
      const facade = TestBed.inject(GridViewsFacade);

      expect(facade.isGridEdited()).toBe(false);
      facade.setGridEdited(true);
      expect(facade.isGridEdited()).toBe(true);
    });
  });
});
