import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';
import { PicklistsEffects } from './picklists.effects';
import {
  LoadPicklists,
  PicklistsLoaded,
  CreateNewJobItem,
  CustomItemAdded,
  CreateNewItemError,
  LoadPicklistsForTenant,
  PicklistsLoadedForTenant
} from './picklists.actions';
import { LogsFacade } from '@hcworkspace/logger';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { provideMockStore } from '@ngrx/store/testing';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { PicklistsFacade } from './picklists.facade';
import { PicklistService } from '../services/picklist.service';
import { CreateJobItemModel } from '../models/create-job-item.model';

describe('PicklistsEffects', () => {
  let actions$: Observable<any>;
  let subject: PicklistsEffects;
  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any {}
  };
  const picklistServiceStub: PicklistService = <any>{
    getEstimateSystemSetupForEstimate(id: string) {},
    getEstimateTenantSetup(id: string, industry?: DiscriminatorIndustry) {},
    addCustomItem(item: CreateJobItemModel) {}
  };
  const initialState = {
    estimates: {
      selectedId: 'selectId123',
      estimateList: []
    },
    picklists: {
      takeoffPicklistId: 'takeoffPick123'
    }
  };
  const scheduleItemsFacade = {};
  const pickListsFacade = {};
  beforeEach(() => {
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

    subject = TestBed.get(PicklistsEffects);
  });

  describe('loadPicklists$', () => {
    it('should work', () => {
      const pickListData = [<any>{ id: 'pick1111' }];
      const loadResponse = cold('a', { a: pickListData });

      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateSystemSetupForEstimate').and.returnValue(loadResponse);

      actions$ = hot('-a', { a: new LoadPicklists() });
      expect(subject.loadPicklists$).toBeObservable(hot('-a', { a: new PicklistsLoaded(pickListData) }));
    });
  });

  describe('loadPicklistsForTenant$', () => {
    it('should work', () => {
      const pickListData = [<any>{ id: 'pick1111' }];
      const loadResponse = cold('a', { a: pickListData });

      const picklistService = TestBed.get(PicklistService);
      spyOn(picklistService, 'getEstimateTenantSetup').and.returnValue(loadResponse);

      actions$ = hot('-a', { a: new LoadPicklistsForTenant() });
      expect(subject.loadPicklistsForTenant$).toBeObservable(hot('-a', { a: new PicklistsLoadedForTenant(pickListData) }));
    });
  });

  describe('createNewJobItem$', () => {
    it('should return a CustomItemAdded action with the payload result from the service', () => {
      const payload: CreateJobItemModel = <any>{
        fittingEntryId: '1010101',
        luckinsManufacturerName: 'ManufacName'
      };
      actions$ = of(new CreateNewJobItem(payload));

      const picklistService = TestBed.get(PicklistService);
      const serviceSpy = spyOn(picklistService, 'addCustomItem').and.returnValue(of(payload.fittingEntryId));

      let resultData: any = null;
      subject.createNewJobItem$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new CustomItemAdded(payload.fittingEntryId));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a CreateNewItemError when an error happened', () => {
      actions$ = hot('a', { a: new CreateNewJobItem(<any>{}) });

      const picklistService = TestBed.get(PicklistService);
      const error = 'There was a server error!';
      spyOn(picklistService, 'addCustomItem').and.returnValue(cold('#', {}, error));
      expect(subject.createNewJobItem$).toBeObservable(hot('a', { a: new CreateNewItemError(error) }));
    });
  });
});
