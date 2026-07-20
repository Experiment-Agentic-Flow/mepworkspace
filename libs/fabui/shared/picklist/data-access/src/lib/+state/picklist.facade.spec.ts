import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom } from 'rxjs';
import { PickListFacade } from './picklist.facade';
import * as PickListActions from './picklist.actions';
import { picklistQuery } from './picklist.selectors';

describe('PickListFacade', () => {
  let store: MockStore;
  let facade: PickListFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PickListFacade, provideMockStore()],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(PickListFacade);
  });

  it('should dispatch getPickList', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getPickList(['Status']);

    expect(dispatchSpy).toHaveBeenCalledWith(PickListActions.getPickList({ list: ['Status'] }));
  });

  it('should expose selectors', async () => {
    store.overrideSelector(picklistQuery.getPickList, [{ name: 'Status', items: [] }]);
    store.overrideSelector(picklistQuery.getLoading, true);
    store.overrideSelector(picklistQuery.getError, null);

    await expect(firstValueFrom(facade.picklist$)).resolves.toEqual([{ name: 'Status', items: [] }]);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(true);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
  });
});
