import { TestBed } from '@angular/core/testing';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import * as MepGridViewsActions from './mep-grid-views.actions';
import { MepGridViewsFacade } from './mep-grid-views.facade';
import { MepGridViewsPartialState } from './mep-grid-views.reducer';
import { Actions } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';

describe('MepGridViewsFacade', () => {
  let store: MockStore<MepGridViewsPartialState>;
  let actions$: Actions;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepGridViewsFacade, provideMockStore({}),
      provideMockActions(() => actions$)
      ],
    });

    store = TestBed.inject(Store) as MockStore<MepGridViewsPartialState>;
    jest.spyOn(store, 'dispatch').mockImplementation(() => {});
    jest.spyOn(store, 'select').mockImplementation(() => of({}));
  });

  it('should load selected view grid config', async () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const mockGridConfig = [{ id: 'testId', name: 'testName', type: 'testType' }];
    jest.spyOn(store, 'pipe').mockReturnValue(of(mockGridConfig));
    const result = await facade.loadSelectedViewGridConfig();
    expect(result).toEqual(mockGridConfig);
  });

  it('should dispatch showCreateViewDialog action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const show = true;
    facade.showCreateViewDialog(show);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.showCreateViewDialog({ show }));
  });

  it('should dispatch getAllMepGridViews action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const groupKey = 'testGroupKey';
    facade.getAllMepGridViews(groupKey);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.getAllMepGridViews({ groupKey }));
  });

  it('should dispatch saveMepGridView action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const groupKey = 'testGroupKey';
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };
    facade.saveMepGridView(groupKey, view);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.saveMepGridView({ groupKey, view }));
  });

  it('should dispatch getMepGridViewById action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const groupKey = 'testGroupKey';
    const id = 'testId';
    facade.getMepGridViewById(groupKey, id);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.getMepGridViewById({ groupKey, id }));
  });

  it('should dispatch updateMepGridView action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const groupKey = 'testGroupKey';
    const id = 'testId';
    const propertyPath = 'testPropertyPath';
    const value = 'testValue';
    facade.updateMepGridView(groupKey, id, propertyPath, value);
    expect(store.dispatch).toHaveBeenCalledWith(
      MepGridViewsActions.updateMepGridView({ groupKey, id, propertyPath, value })
    );
  });

  it('should dispatch deleteMepGridView action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const groupKey = 'testGroupKey';
    const id = 'testId';
    facade.deleteMepGridView(groupKey, id);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.deleteMepGridView({ groupKey, id }));
  });

  it('should dispatch setSelectedView action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const view: View = { id: 'testId', name: 'testName', gridConfig: [] };
    facade.setSelectedView(view);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.setSelectedView({ view }));
  });

  it('should dispatch checkIsApplicationSettingsGroupExists action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const groupKey = 'testGroupKey';
    facade.checkApplicationSettingsGroupExists(groupKey);
    expect(store.dispatch).toHaveBeenCalledWith(
      MepGridViewsActions.checkIsApplicationSettingsGroupExists({ groupKey })
    );
  });

  it('should dispatch setIsGridUpdated action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    facade.setIsGridUpdated(true);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.setIsGridUpdated({ isUpdated: true }));
  });

  it('should emit saveMepGridViewSuccessEvent$', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
    const mockAction = MepGridViewsActions.saveMepGridViewSuccess({ view: mockView });
    actions$ = of(mockAction);

    facade.saveMepGridViewSuccessEvent$.subscribe((action) => {
      
      expect(action).toEqual(mockAction.view);
    });
  });

  it('should emit deleteMepGridViewSuccessEvent$', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const mockView: View = { id: 'testId', name: 'testName', gridConfig: [] };
    const mockAction = MepGridViewsActions.deleteMepGridViewSuccess({ deletedView: mockView });
    actions$ = of(mockAction);

    facade.deleteMepGridViewSuccessEvent$.subscribe((view) => {
      
      expect(view).toEqual(mockAction.deletedView);
    });
  });

  describe('setDefaultView', () => {
    it('should dispatch setDefaultView action', () => {
      const facade = TestBed.inject(MepGridViewsFacade);
      const defaultView: View = { id: '1', name: 'default', gridConfig: [], isDefaultView: true };
      facade.setDefaultView(defaultView);
      expect(store.dispatch).toHaveBeenCalledWith(
        MepGridViewsActions.setDefaultView({ defaultView })
      );
    });
  })
});
