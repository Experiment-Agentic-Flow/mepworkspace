import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import * as GridViewsActions from './grid-views.actions';
import { GridViewsFacade } from './grid-views.facade';
import { GridViewsPartialState } from './grid-views.reducer';
import { Actions } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';

describe('GridViewsFacade', () => {
  let store: MockStore<GridViewsPartialState>;
  let actions$: Actions;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        GridViewsFacade,
        provideMockStore({}),
        provideMockActions(() => actions$),
      ],
    });

    store = TestBed.inject(Store) as MockStore<GridViewsPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation();
    jest.spyOn(store, 'select').mockImplementation(() => of({}));
  });

  it('should load selected view grid config', async () => {
    const facade = TestBed.inject(GridViewsFacade);
    const mockGridConfig = [{ id: 'testId', name: 'testName', type: 'testType' }];
    jest.spyOn(store, 'pipe').mockReturnValue(of(mockGridConfig));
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
    facade.getAllMepGridViews(groupKey);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.getAllMepGridViews({ groupKey }));
  });

  it('should dispatch saveMepGridView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };
    facade.saveMepGridView(view);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.saveMepGridView({ view }));
  });

  it('should dispatch getMepGridViewById action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const id = 'testId';
    facade.getMepGridViewById(id);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.getMepGridViewById({ id }));
  });

  it('should dispatch updateMepGridView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const id = 'testId';
    const propertyPath = 'testPropertyPath';
    const value = 'testValue';
    facade.updateMepGridView(id, propertyPath, value);
    expect(store.dispatch).toHaveBeenCalledWith(
      GridViewsActions.updateMepGridView({ id, propertyPath, value })
    );
  });

  it('should dispatch deleteMepGridView action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const id = 'testId';
    facade.deleteMepGridView(id);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.deleteMepGridView({ id }));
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
    expect(store.dispatch).toHaveBeenCalledWith(
      GridViewsActions.checkAppSettingsGroupExists()
    );
  });

  it('should dispatch setIsGridUpdated action', () => {
    const facade = TestBed.inject(GridViewsFacade);
    facade.setIsGridUpdated(true);
    expect(store.dispatch).toHaveBeenCalledWith(GridViewsActions.setIsGridUpdated({ isUpdated: true }));
  });

  it('should emit saveMepGridViewSuccessEvent$', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
    const mockAction = GridViewsActions.saveMepGridViewSuccess({ view: mockView });
    actions$ = of(mockAction);

    facade.saveMepGridViewSuccessEvent$.subscribe((action) => {
      expect(action).toEqual(mockAction.view);
    });
  });

  it('should emit deleteMepGridViewSuccessEvent$', () => {
    const facade = TestBed.inject(GridViewsFacade);
    const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
    const mockAction = GridViewsActions.deleteMepGridViewSuccess({ deletedView: mockView });
    actions$ = of(mockAction);

    facade.deleteMepGridViewSuccessEvent$.subscribe((action) => {
      expect(action).toEqual(mockAction.deletedView);
    });
  });

  describe('setDefaultView', () => {
    it('should dispatch setDefaultView action', () => {
      const facade = TestBed.inject(GridViewsFacade);
      const defaultView: View = { id: '1', name: 'default', gridConfig: [], isDefaultView: true };
      facade.setDefaultView(defaultView);
      expect(store.dispatch).toHaveBeenCalledWith(
        GridViewsActions.setDefaultView({ defaultView })
      );
    });
  });
});
