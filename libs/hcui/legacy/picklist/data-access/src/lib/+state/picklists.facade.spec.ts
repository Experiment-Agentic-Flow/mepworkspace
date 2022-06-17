import { TestBed } from '@angular/core/testing';
import { PicklistsFacade } from './picklists.facade';
import * as PicklistsActions from './picklists.actions';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { picklistsQuery } from './picklists.selectors';
import { EMPTY, of } from 'rxjs';

describe('PicklistsFacade', () => {
  const createObject = (id: string) => ({
    id: id,
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [PicklistsFacade, provideMockStore()],
      });
    });

    it('should be created', () => {
      const subject = TestBed.inject(PicklistsFacade);
      expect(subject).toBeTruthy();
    });

    describe('loaded$', () => {
      it('should return whether picklists are loaded or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getLoaded) {
            return of(true);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.loaded$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(true);
      });
    });

    describe('creating$', () => {
      it('should return whether picklist is creating or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getPicklistCreating) {
            return of(true);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.creating$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(true);
      });
    });

    describe('allPicklists$', () => {
      it('should return all picklists', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllPicklists) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allPicklists$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('selectedPicklists$', () => {
      it('should return selected picklist', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getSelectedPicklists) {
            return of(createObject('2'));
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.selectedPicklists$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(createObject('2'));
      });
    });

    describe('selectedTakeoffItem$', () => {
      it('should return selected takeoff item', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getSelectedTakeoffItem) {
            return of(createObject('2'));
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.selectedTakeoffItem$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(createObject('2'));
      });
    });

    describe('loadedPicklistsForTenant$', () => {
      it('should return whether picklists are loaded or not for the tenant', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getLoadedPicklistsForTenant) {
            return of(true);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.loadedPicklistsForTenant$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(true);
      });
    });

    describe('allPicklistsForTenant$', () => {
      it('should return whether picklists are loaded or not for the tenant', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllPicklistsForTenant) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allPicklistsForTenant$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('allPicklistsForTenant$', () => {
      it('should return whether picklists are loaded or not for the tenant', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllPicklistsForTenant) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allPicklistsForTenant$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('loadedFlatSystems$', () => {
      it('should return whether flat systems loaded or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getloadedFlatSystems) {
            return of(true);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.loadedFlatSystems$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(true);
      });
    });

    describe('allFlatSystems$', () => {
      it('should return all flat systems', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllFlatSystems) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allFlatSystems$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('takeoffPicklistId$', () => {
      it('should return takeoff picklist id', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getTakeoffPicklistId) {
            return of('1');
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.takeoffPicklistId$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual('1');
      });
    });

    describe('takeoffPicklist$', () => {
      it('should return takeoff picklist', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getTakeoffPicklist) {
            return of(createObject('1'));
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.takeoffPicklist$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(createObject('1'));
      });
    });

    describe('loadedPicklistParts$', () => {
      it('should return where picklist parts are loaded or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getloadedPicklistParts) {
            return of(true);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.loadedPicklistParts$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(true);
      });
    });

    describe('allPicklistParts$', () => {
      it('should return all picklist parts', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllPicklistParts) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allPicklistParts$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('allItemSizes$', () => {
      it('should return all item sizes', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllItemSizes) {
            return of(['1/3', '1/2']);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allItemSizes$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(['1/3', '1/2']);
      });
    });

    describe('selectedItemSize$', () => {
      it('should return selected item size', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getSelectedItemSize) {
            return of('1/3');
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.selectedItemSize$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual('1/3');
      });
    });

    describe('autoAssignedSize$', () => {
      it('should return auto assigned size', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAutoAssignedSize) {
            return of('1/3');
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.autoAssignedSize$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual('1/3');
      });
    });

    describe('takeoffItemPricing$', () => {
      it('should return takeoff item price detail', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getTakeoffItemPricing) {
            return of(createObject('1'));
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.takeoffItemPricing$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(createObject('1'));
      });
    });

    describe('jobItemPicklists$', () => {
      it('should return job item picklists', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getJobItemPicklists) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.jobItemPicklists$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('nonJobItemPicklists$', () => {
      it('should return non job item picklists', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getNonJobItemPicklists) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.nonJobItemPicklists$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('allJobItemPicklists$', () => {
      it('should return all job item picklists', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getAllJobItemPicklists) {
            return of([createObject('1'), createObject('2')]);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.allJobItemPicklists$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual([createObject('1'), createObject('2')]);
      });
    });

    describe('customItem$', () => {
      it('should return available custom item', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getCustomItemAvailable) {
            return of(createObject('1'));
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.customItem$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(createObject('1'));
      });
    });

    describe('isCreatingJobItem$', () => {
      it('should return whether job item creating or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getIsCreatingJobItem) {
            return of(false);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.isCreatingJobItem$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(false);
      });
    });

    describe('isGettingPricing$', () => {
      it('should return whether getting price detail or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getIsGettingPricing) {
            return of(false);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.isGettingPricing$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(false);
      });
    });

    describe('isGettingPricing$', () => {
      it('should return whether getting price detail or not', () => {
        const mockStore = TestBed.inject(Store);
        spyOn(mockStore, 'select').and.callFake((selector) => {
          if (selector === picklistsQuery.getIsGettingPricing) {
            return of(false);
          }

          return EMPTY;
        });

        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const emits = [];
        subject.isGettingPricing$.subscribe((result) => emits.push(result));
        expect(emits[0]).toEqual(false);
      });
    });

    describe('loadAll', () => {
      it('should dispatch an action to load all picklists', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.loadAll();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.LoadPicklists());
      });
    });

    describe('createSystem', () => {
      it('should dispatch an action to create system', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.createSystem([]);

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.CreateSystem([]));
      });
    });

    describe('deleteSystem', () => {
      it('should dispatch an action to delete system', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.deleteSystem([]);

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.DeleteSystem([]));
      });
    });

    describe('loadFlatSystems', () => {
      it('should dispatch an action to load flat systems', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.loadFlatSystems();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.LoadFlatSystems());
      });
    });

    describe('loadPickListParts', () => {
      it('should dispatch an action to load picklist parts', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.loadPickListParts();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.LoadPickListParts());
      });
    });

    describe('loadPicklistsForTenant', () => {
      it('should dispatch an action to load picklists for tenant', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.loadPicklistsForTenant();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.LoadPicklistsForTenant());
      });
    });

    describe('selectTakeoffPicklist', () => {
      it('should dispatch an action to select takeoff picklist by picklist id', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.selectTakeoffPicklist('1');

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.TakeoffPicklistSelected('1'));
      });
    });

    describe('selectTakeoffItem', () => {
      it('should dispatch an action to select takeoff item by id', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.selectTakeoffItem('1');

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.TakeoffItemSelected('1'));
      });
    });

    describe('createNewJobItem', () => {
      it('should dispatch an action to create new job item', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.createNewJobItem(<any>createObject('1'));

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.CreateNewJobItem(<any>createObject('1')));
      });
    });

    describe('createNewBDItem', () => {
      it('should dispatch an action to create new building data item', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.createNewBDItem('2');

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.CreateNewBDItem('2'));
      });
    });

    describe('resetSelectedPicklist', () => {
      it('should dispatch an action to reset selected picklist', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.resetSelectedPicklist();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.ResetSelectedPicklist());
      });
    });

    describe('unloadPricing', () => {
      it('should dispatch an action to unload price detail', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.unloadPricing();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.UnloadPricing());
      });
    });

    describe('selectItemSize', () => {
      it('should dispatch an action to select item size from list', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.selectItemSize('1/4', 1);

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.ItemSizeSelected('1/4', 1));
      });
    });

    describe('resetSelectedSize', () => {
      it('should dispatch an action to select item size from list', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.resetSelectedSize();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.ResetSelectedSize());
      });
    });

    describe('addCustomSize', () => {
      it('should dispatch an action to add custom size', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.addCustomSize(<any>createObject('1'));

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.ItemCustomSize(<any>createObject('1')));
      });
    });

    describe('selectedItemSizeLoaded', () => {
      it('should dispatch an action to select price detail from list by id and size', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        const price = <any>{ id: '1', itemSize: '1/4' };
        subject.selectedItemSizeLoaded(price);

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.SelectedItemPriceLoaded(price, '1/4'));
      });
    });

    describe('setItemSizeList', () => {
      it('should dispatch an action to select item sizes by picklist id', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.setItemSizeList('1');

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.SetItemSizeList('1'));
      });
    });

    describe('startGettingPricing', () => {
      it('should dispatch an action to start getting price detail', () => {
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;

        subject.startGettingPricing();

        expect(mockStore.dispatch).toHaveBeenCalledWith(new PicklistsActions.StartGettingPricing());
      });
    });

    describe('setIsModifyingSystem', () => {
      it('should set when modifying the system or not', () => {
        const subject = TestBed.inject(PicklistsFacade) as PicklistsFacade;
        const emits = [];

        subject.isModifyingSystem$.subscribe((result) => emits.push(result));

        subject.setIsModifyingSystem(true);

        expect(emits.length).toEqual(2);
        expect(emits[1]).toEqual(true);
      });
    });
  });
});
