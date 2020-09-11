import { TestBed } from '@angular/core/testing';
import { Observable, of, ReplaySubject } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';
import { PicklistsEffects } from './picklists.effects';
import * as PicklistsActions from './picklists.actions';
import { LogsFacade } from '@hcworkspace/logger';
import { DiscriminatorIndustry, Catalog } from '@hcworkspace/data-models/estimate-models';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ScheduleItemsFacade, loadUnassignedScheduleItems } from '@hcworkspace/schedule-items';
import { PicklistsFacade } from './picklists.facade';
import { PicklistService } from '../services/picklist.service';
import { CreateJobItemModel } from '../models/create-job-item.model';
import { CustomSizeData } from '../models/custom-size-data.model';
import { SystemSetupPayload } from '../models/system-setup-payload.model';
import { SystemSetupViewModel } from '../models/system-setup-view.model';
import { PickListSetupViewModel } from '../models/picklist-setup-view.model';
import { ContextSetting } from '../models/context-setting.model';
import { FlatSystemsView } from '../models/flat-systems-view.model';
import { TakeoffPartView } from '../models/takeoff-part-view.model';
import { PricingViewModel } from '../models/pricing-view.model';

describe('PicklistsEffects', () => {
  let actions$;
  let initialState;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const logsFacadeStub: LogsFacade = <any>{
      saveLog(): any {}
    };
    const picklistServiceStub: PicklistService = <PicklistService>{
      getEstimateSystemSetupForEstimate(id: string, industry?: DiscriminatorIndustry) {},
      getEstimateTenantSetup(id: string, industry?: DiscriminatorIndustry) {},
      addCustomItem(customItem: CreateJobItemModel) {},
      saveEstimateSystemSetup(systems: SystemSetupPayload) {},
      getFlatSystems(selectedId: string) {},
      getPicklistParts(takeoffPicklistId: string) {},
      addBDItem(fittingEntryId: string, estimateId: string, picklistId: string) {},
      getFittingPricing(id: string, key: number, size: string, estimateId: string) {},
      addCustomsize(size: CustomSizeData) {}
    };
    initialState = {
      estimates: {},
      picklists: {}
    };
    const scheduleItemsFacade = <ScheduleItemsFacade>{
      loadUnassignedScheduleItems() {}
    };
    const pickListsFacade = <PicklistsFacade>{
      setIsModifyingSystem(isModifyingSystem: boolean) {}
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        PicklistsEffects,
        DataPersistence,
        { provide: PicklistService, useFactory: () => picklistServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacade },
        { provide: PicklistsFacade, useFactory: () => pickListsFacade },
        provideMockStore({ initialState }),
        provideMockActions(() => actions$)
      ]
    });
  });

  describe('loadPicklists$', () => {
    it('should dispatch an action contains the list of successfully retrieved systems when there is no industry details', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          estimateList: [],
          selectedId: '1'
        }
      });

      const emits = [];
      const response = [<SystemSetupViewModel>{ id: '1' }];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateSystemSetupForEstimate')
        .withArgs('1', null)
        .and.returnValue(of(response));

      subject.loadPicklists$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPicklists());
      expect(emits[0]).toEqual(new PicklistsActions.PicklistsLoaded(response));
    });

    it('should dispatch an action contains the list of successfully retrieved systems when industry is electrical', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          estimateList: [{ id: '1', industry: DiscriminatorIndustry.Electrical }],
          selectedId: '1'
        }
      });

      const emits = [];
      const response = [<SystemSetupViewModel>{ id: '1' }];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateSystemSetupForEstimate')
        .withArgs('1', DiscriminatorIndustry.Electrical)
        .and.returnValue(of(response));

      subject.loadPicklists$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPicklists());
      expect(emits[0]).toEqual(new PicklistsActions.PicklistsLoaded(response));
    });

    it('should dispatch a failure action when there is an error while getting system setup for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          estimateList: [],
          selectedId: '1'
        }
      });

      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateSystemSetupForEstimate').and.throwError('something went wrong');

      subject.loadPicklists$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPicklists());
      expect(emits[0]).toEqual(new PicklistsActions.PicklistsLoadError(new Error('something went wrong')));
    });
  });

  describe('loadPicklistsForTenant$', () => {
    it('should dispatch an action contains the list of successfully retrieved picklists for tenant when there is no industry details', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          estimateList: [],
          selectedId: '1'
        }
      });

      const emits = [];
      const response = [<PickListSetupViewModel>{ id: '1' }];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateTenantSetup')
        .withArgs('1', null)
        .and.returnValue(of(response));

      subject.loadPicklistsForTenant$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPicklistsForTenant());
      expect(emits[0]).toEqual(new PicklistsActions.PicklistsLoadedForTenant(response));
    });

    it('should dispatch an action contains the list of successfully retrieved picklists for tenant when industry is electrical', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          estimateList: [{ id: '1', industry: DiscriminatorIndustry.Electrical }],
          selectedId: '1'
        }
      });

      const emits = [];
      const response = [<PickListSetupViewModel>{ id: '1' }];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateTenantSetup')
        .withArgs('1', DiscriminatorIndustry.Electrical)
        .and.returnValue(of(response));

      subject.loadPicklistsForTenant$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPicklistsForTenant());
      expect(emits[0]).toEqual(new PicklistsActions.PicklistsLoadedForTenant(response));
    });

    it('should dispatch a failure action when there is an error while getting picklists for tenant', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          estimateList: [],
          selectedId: '1'
        }
      });

      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateTenantSetup').and.throwError('something went wrong');

      subject.loadPicklistsForTenant$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPicklistsForTenant());
      expect(emits[0]).toEqual(new PicklistsActions.PicklistsLoadErrorForTenant(new Error('something went wrong')));
    });
  });

  describe('createConfigure$', () => {
    it('should dispatch an action contains the list of successfully retrieved system when save systems for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistsFacade = TestBed.get(PicklistsFacade) as PicklistsFacade;
      const scheduleItemsFacade = TestBed.get(ScheduleItemsFacade) as ScheduleItemsFacade;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const systems = [<SystemSetupViewModel>{ id: '1' }];

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        }
      });

      picklistsFacade.setIsModifyingSystem = jasmine.createSpy('setIsModifyingSystem');
      scheduleItemsFacade.loadUnassignedScheduleItems = jasmine.createSpy('loadUnassignedScheduleItems');
      spyOn(picklistService, 'saveEstimateSystemSetup')
        .withArgs(<SystemSetupPayload>{
          estimateId: '1',
          context: ContextSetting.Estimate,
          systems: systems
        })
        .and.returnValue(of(systems));

      const emits = [];
      subject.createConfigure$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CreateSystem(systems));

      expect(emits[0]).toEqual(new PicklistsActions.CreateSystemCreated(systems));
      expect(picklistsFacade.setIsModifyingSystem).toHaveBeenCalledWith(false);
      expect(scheduleItemsFacade.loadUnassignedScheduleItems).toHaveBeenCalled();
    });

    it('should dispatch a failure action when there is an error while save systems for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;
      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        }
      });
      const systems = [<SystemSetupViewModel>{ id: '1' }];
      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'saveEstimateSystemSetup').and.throwError('something went wrong');

      subject.createConfigure$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CreateSystem(systems));
      expect(emits[0]).toEqual(new PicklistsActions.CreateSystemCreateError(new Error('something went wrong')));
    });
  });

  describe('deleteSystem$', () => {
    it('should dispatch an action contains the list of successfully deleted systems when deleting system for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const systems = [<SystemSetupViewModel>{ id: '1' }];

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        }
      });

      spyOn(picklistService, 'saveEstimateSystemSetup')
        .withArgs(<SystemSetupPayload>{
          estimateId: '1',
          context: ContextSetting.Estimate,
          systems: systems
        })
        .and.returnValue(of(systems));

      const emits = [];
      subject.deleteSystem$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.DeleteSystem(systems));

      expect(emits[0]).toEqual(new PicklistsActions.DeleteSystemDeleted(systems));
      expect(emits[1]).toEqual(loadUnassignedScheduleItems());
    });

    it('should dispatch a failure action when there is an error while delete systems for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;
      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        }
      });
      const systems = [<SystemSetupViewModel>{ id: '1' }];
      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'saveEstimateSystemSetup').and.throwError('something went wrong');

      subject.deleteSystem$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.DeleteSystem(systems));
      expect(emits[0]).toEqual(new PicklistsActions.DeleteSystemDeleteError(new Error('something went wrong')));
    });
  });

  describe('loadedFlatSystems$', () => {
    it('should dispatch an action contains the list of successfully flat systems when getting all flat systems for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const systems = [<FlatSystemsView>{ id: '1' }];

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        }
      });

      spyOn(picklistService, 'getFlatSystems')
        .withArgs('1')
        .and.returnValue(of(systems));

      const emits = [];
      subject.loadedFlatSystems$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadFlatSystems());

      expect(emits[0]).toEqual(new PicklistsActions.FlatSystemsLoaded(systems));
    });

    it('should dispatch a failure action when there is an error while getting all flat systems for estimate', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;
      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        }
      });
      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getFlatSystems').and.throwError('something went wrong');

      subject.loadedFlatSystems$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadFlatSystems());
      expect(emits[0]).toEqual(new PicklistsActions.FlatSystemsLoadError(new Error('something went wrong')));
    });
  });

  describe('loadedParts$', () => {
    it('should dispatch an action contains the list of successfully picklist parts when getting parts for selected picklist', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const parts = [<TakeoffPartView>{ fittingEntryId: '1' }];

      store.setState({
        ...initialState,
        picklists: {
          takeoffPicklistId: '1'
        }
      });

      spyOn(picklistService, 'getPicklistParts')
        .withArgs('1')
        .and.returnValue(of(parts));

      const emits = [];
      subject.loadedParts$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPickListParts());

      expect(emits[0]).toEqual(new PicklistsActions.PartsLoaded(parts));
    });

    it('should dispatch a failure action when there is an error while getting parts for selected picklist', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;
      store.setState({
        ...initialState,
        picklists: {
          takeoffPicklistId: '1'
        }
      });
      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getPicklistParts').and.throwError('something went wrong');

      subject.loadedParts$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.LoadPickListParts());
      expect(emits[0]).toEqual(new PicklistsActions.PartsLoadedError(new Error('something went wrong')));
    });
  });

  describe('createNewJobItem$', () => {
    it('should dispatch an action contains the custom item id when create custom item for selected estimate and picklist', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const logsFacade = TestBed.get(LogsFacade) as LogsFacade;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const createJobItemModel = <CreateJobItemModel>{
        itemName: 'itemName',
        laborHours: 10,
        unitPrice: 100,
        size: '1/4',
        shortDescription: 'shortDescription',
        fittingEntryId: 'fittingEntryId',
        luckinsManufacturerName: 'luckinsManufacturerName',
        catalogueNumber: 'catalogueNumber',
        catalog: Catalog.Topaz,
        product: "test"        
      };

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        },
        picklists: {
          takeoffPicklistId: '2'
        }
      });

      spyOn(picklistService, 'addCustomItem')
        .withArgs(<CreateJobItemModel>{
          estimateId: '1',
          picklistId: '2',
          ...createJobItemModel
        })
        .and.returnValue(of('3'));
      logsFacade.saveLog = jasmine.createSpy('saveLog');

      const emits = [];
      subject.createNewJobItem$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CreateNewJobItem(createJobItemModel));

      expect(emits[0]).toEqual(new PicklistsActions.CustomItemAdded('3'));
      expect(logsFacade.saveLog).toHaveBeenCalledWith(
        'New item ' + createJobItemModel.itemName + ' created',
        'success'
      );
    });

    it('should dispatch a failure action when there is an error while create new job item', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const createJobItemModel = <CreateJobItemModel>{
        itemName: 'itemName',
        laborHours: 10,
        unitPrice: 100,
        size: '1/4',
        shortDescription: 'shortDescription',
        fittingEntryId: 'fittingEntryId',
        luckinsManufacturerName: 'luckinsManufacturerName',
        catalogueNumber: 'catalogueNumber',
        catalog: Catalog.Custom,
        product: "test product"
      };

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        },
        picklists: {
          takeoffPicklistId: '2'
        }
      });

      spyOn(picklistService, 'addCustomItem')
        .withArgs(<CreateJobItemModel>{
          estimateId: '1',
          picklistId: '2',
          ...createJobItemModel
        })
        .and.throwError('something went wrong');

      const emits = [];
      subject.createNewJobItem$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CreateNewJobItem(createJobItemModel));

      expect(emits[0]).toEqual(new PicklistsActions.CreateNewItemError(new Error('something went wrong')));
    });
  });

  describe('createNewBDItem$', () => {
    it('should dispatch an action contains the fitting id when adding new building data to takeoff', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const logsFacade = TestBed.get(LogsFacade) as LogsFacade;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        },
        picklists: {
          takeoffPicklistId: '2'
        }
      });

      spyOn(picklistService, 'addBDItem')
        .withArgs('3', '1', '2')
        .and.returnValue(of('4'));
      logsFacade.saveLog = jasmine.createSpy('saveLog');

      const emits = [];
      subject.createNewBDItem$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CreateNewBDItem('3'));

      expect(emits[0]).toEqual(new PicklistsActions.CustomItemAdded('4'));
      expect(logsFacade.saveLog).toHaveBeenCalledWith('Building Data New item: fitting entry id 3 created', 'success');
    });

    it('should dispatch a failure action when there is an error while adding new building data to takeoff', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        },
        picklists: {
          takeoffPicklistId: '2'
        }
      });

      spyOn(picklistService, 'addBDItem')
        .withArgs('3', '1', '2')
        .and.throwError('something went error');

      const emits = [];
      subject.createNewBDItem$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CreateNewBDItem('3'));

      expect(emits[0]).toEqual(new PicklistsActions.CreateNewItemError(new Error('something went error')));
    });
  });

  describe('reloadParts$', () => {
    it('should dispatch an action contains the list of successfully picklist parts when reload parts for selected picklist', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const parts = [<TakeoffPartView>{ fittingEntryId: '1' }];

      store.setState({
        ...initialState,
        picklists: {
          takeoffPicklistId: '1'
        }
      });

      spyOn(picklistService, 'getPicklistParts')
        .withArgs('1')
        .and.returnValue(of(parts));

      const emits = [];
      subject.reloadParts$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CustomItemAdded('1'));

      expect(emits[0]).toEqual(new PicklistsActions.PartsLoaded(parts));
    });

    it('should dispatch a failure action when there is an error while reload parts for selected picklist', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;
      store.setState({
        ...initialState,
        picklists: {
          takeoffPicklistId: '1'
        }
      });
      const emits = [];
      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getPicklistParts').and.throwError('something went wrong');

      subject.reloadParts$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.CustomItemAdded('1'));
      expect(emits[0]).toEqual(new PicklistsActions.PartsLoadedError(new Error('something went wrong')));
    });
  });

  describe('loadCurrentItemPrice$', () => {
    it('should dispatch an action contains the price item detail and size when get price detail for takeoff', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        },
        picklists: {
          selectedTakeoffItemId: '2'
        }
      });

      const priceDetail = <PricingViewModel>{
        fittingId: '123'
      };

      spyOn(picklistService, 'getFittingPricing')
        .withArgs('2', 1, '1/4', '1')
        .and.returnValue(of(priceDetail));

      const emits = [];
      subject.loadCurrentItemPrice$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.ItemSizeSelected('1/4', 1));

      expect(emits[0]).toEqual(new PicklistsActions.SelectedItemPriceLoaded(priceDetail, '1/4'));
    });

    it('should dispatch a failure action when there is an error while getting price detail for takeoff', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      store.setState({
        ...initialState,
        estimates: {
          selectedId: '1'
        },
        picklists: {
          selectedTakeoffItemId: '2'
        }
      });

      spyOn(picklistService, 'getFittingPricing')
        .withArgs('2', 1, '1/4', '1')
        .and.throwError('something went error');

      const emits = [];
      subject.loadCurrentItemPrice$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.ItemSizeSelected('1/4', 1));

      expect(emits[0]).toEqual(new PicklistsActions.SelectedItemPriceLoadedError(new Error('something went error')));
    });
  });

  describe('customItemSize$', () => {
    it('should dispatch an action contains the custom item id when create custom size for selected takeoff', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const customSizeData = <CustomSizeData>{
        size: '1',
        laborHours: 10,
        unitPrice: 100
      };

      store.setState({
        ...initialState,
        picklists: {
          selectedTakeoffItemId: '2'
        }
      });

      spyOn(picklistService, 'addCustomsize')
        .withArgs(<CustomSizeData>{
          itemId: '2',
          ...customSizeData
        })
        .and.returnValue(of(['1/4']));

      const emits = [];
      subject.customItemSize$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.ItemCustomSize(customSizeData));

      expect(emits[0]).toEqual(new PicklistsActions.CustomSizeAdded(['1/4'], '2', '1'));
    });

    it('should dispatch a failure action when there is an error while create custom size for selected takeoff', () => {
      const subject = TestBed.get(PicklistsEffects) as PicklistsEffects;
      const picklistService = TestBed.get(PicklistService);
      const store = TestBed.get<Store<{ estimates: any; picklists: any }>>(Store) as MockStore<{
        estimates: any;
        picklists: any;
      }>;

      const customSizeData = <CustomSizeData>{
        size: '1/4',
        laborHours: 10,
        unitPrice: 100
      };

      store.setState({
        ...initialState,
        picklists: {
          selectedTakeoffItemId: '2'
        }
      });

      spyOn(picklistService, 'addCustomsize')
        .withArgs(<CustomSizeData>{
          itemId: '2',
          ...customSizeData
        })
        .and.throwError('something went wrong')

      const emits = [];
      subject.customItemSize$.subscribe(result => emits.push(result));

      actions$.next(new PicklistsActions.ItemCustomSize(customSizeData));

      expect(emits[0]).toEqual(new PicklistsActions.CustomSizeError(new Error('something went wrong')));
    });
  });
});
