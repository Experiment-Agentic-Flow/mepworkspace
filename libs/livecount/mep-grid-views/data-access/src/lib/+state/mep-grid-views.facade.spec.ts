import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MepGridViewsPartialState } from './mep-grid-views.reducer';
import { TestBed } from '@angular/core/testing';
import { initialState } from '@hcworkspace/fmsconnect/data-access';
import { Store } from '@ngrx/store';
import { MepGridViewsFacade } from './mep-grid-views.facade';
import * as MepGridViewsActions from './mep-grid-views.actions';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { of } from 'rxjs';

describe('MepGridViewsFacade', () => {
  let store: MockStore<MepGridViewsPartialState>;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MepGridViewsFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<MepGridViewsPartialState>;
    spyOn(store, 'dispatch');
    spyOn(store, 'select');
  });

  it('should load selected view grid config', async () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    const mockGridConfig = [{ id: 'testId', name: 'testName', type: 'testType' }];
    spyOn(store, 'pipe').and.returnValue(of(mockGridConfig));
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

  it('should dispatch setIsGridUpdatedFlag action', () => {
    const facade = TestBed.inject(MepGridViewsFacade);
    facade.setIsGridUpdatedFlag(true);
    expect(store.dispatch).toHaveBeenCalledWith(MepGridViewsActions.setIsGridUpdatedFlag({ isUpdated: true }));
  });
});
