import { DataPersistence } from '@nrwl/angular';
import { DiscriminatorIndustry, LaborUnits, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { Estimate } from '../models';
import { EffectsModule } from '@ngrx/effects';
import { EstimateDataService } from '../services/estimate-data.service';
import { EstimateService } from '../services/estimate.service';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MockService } from 'ng-mocks';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { Store, StoreModule } from '@ngrx/store';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { hot, cold } from '@nrwl/angular/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  LoadEstimates,
  EstimateCreated,
  CreateEstimate,
  EditEstimate,
  EstimateEdited,
  EstimatesLoadError,
  EstimateCreateError,
  FetchThumbNails,
  ThumbNailsLoaded,
  EditEstimateError,
  EstimateDelete,
  EstimateDeleteError,
  LaborUnitsChanged,
  ChangeLaborSavingStatus,
  RevertEditedEstimateLaborUnits,
  EstimatesLoaded,
  LoadEstimate,
  LoadEstimateSuccess,
  DeleteAllEstimatesForProject,
  DeleteAllEstimatesForProjectError,
  DeleteAllEstimatesForProjectSuccess,
} from './estimates.actions';

describe('EstimatesEffects', () => {
  let actions$: Observable<any>;
  let subject: EstimatesEffects;

  beforeEach(() => {
    const estimateServiceStub: EstimateService = <any>{
      createEstimate(estimate: Estimate) {},
      getEstimate() {},
      getThumbNails(a) {},
      getEstimates() {},
      getFirstDrawingForEstimate() {},
      get loadEstimates$() {
        return;
      },
      deleteEstimate(estimateId: string) {},
    };

    const estimatesFacade: EstimatesFacade = <any>{
      setFinalPricingCheckInProgress: () => {},
      raiseApiError: () => {},
    };

    const toastServiceStub = <any>{
      success() {},
      error() {},
    };

    const initialState = {
      estimates: {
        estimateList: [<any>{ id: 'id112', status: 'Pending' }],
      },
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() {},
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        EstimatesEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    subject = TestBed.inject(EstimatesEffects);
    spyOn(console, 'error');
  });

  describe('loadEstimates$', () => {
    it('should emit an error action when there has been error retrieving estimates', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new LoadEstimates() });
      expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should emit a LoadEstimateSuccess action with the payload of the retrieved estimate that includes the drawing thumbnail Uri', () => {
      const estimateServiceStub = TestBed.inject(EstimateDataService);
      estimateServiceStub.getEstimate = () => cold('-a|', { a: { id: 'estimate-1' } });

      actions$ = hot('-a', { a: new LoadEstimate('estimate-id-1') });
      expect(subject.loadEstimate$).toBeObservable(
        hot('--a', {
          a: new LoadEstimateSuccess(<any>{
            id: 'estimate-1',
          }),
        })
      );
    });

    it('should emit an EstimatesLoaded action after success retrieving estimates', () => {
      const estimateResponse = of([
        <any>{
          id: 'estimate-1',
          industry: DiscriminatorIndustry.Mechanical,
          region: 'UK',
          workBreakdownTreeList: [],
        },
      ]);

      const createdEstimateResponse = cold('a', { a: estimateResponse });

      const serviceStub = TestBed.inject(EstimateDataService);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: new LoadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoaded(<any>estimateResponse) }));
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(of([]));
      actions$ = of(new LoadEstimates());

      subject.loadEstimates$.subscribe((res) => {
        const response = res;
      });

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('load thumbmails$', () => {
    it('should emit an error action when there has been an error retrieving thumbnails', () => {
      const estimateServiceStub = TestBed.inject(EstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(estimateServiceStub, 'getThumbNails').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new FetchThumbNails(['a', 'b']) });
      expect(subject.loadThumbNails$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should emit a thumbnails loaded action after success retieving thumbnails', () => {
      const estimateServiceStub = TestBed.inject(EstimateService);

      const data = [{ id: 'estimate-id' }];

      const createdEstimateResponse = cold('a', { a: <any>data });
      spyOn(estimateServiceStub, 'getThumbNails').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: new FetchThumbNails(['a', 'b']) });
      expect(subject.loadThumbNails$).toBeObservable(hot('-a', { a: new ThumbNailsLoaded(<any>data) }));
    });
  });

  describe('createEstimate$', () => {
    it('should emit actions for estimate created, with the payload of the created estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(serviceStub, 'createEstimate').and.callFake((estimate) => {
        if (estimate.id === 'estimate-id') return createdEstimateResponse;
      });
      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems),
      });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreated(<any>{ id: 'estimate-id' }) }));
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems),
      });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreateError('error') }));
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);
      const featureScheduleItems = false;
      actions$ = of(new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems));

      subject.createEstimate$.subscribe((res) => {
        const response = res;
      });

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should set the color on each wbsReferenceTree before EstimateCreated action is dispatched', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createdEstimateResponse = of(<any>{
        id: '12345',
        workBreakdownTreeList: [
          <WorkBreakdownTree>{
            color: null,
            id: 'treeId',
            name: 'WorkBreakdown',
          },
        ],
      });

      const serviceSpy = spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);

      const wbsReferenceTrees = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeId',
          name: 'WorkBreakdown',
        },
      ];

      actions$ = of(new CreateEstimate(<any>{ id: '12345', workBreakdownTreeList: wbsReferenceTrees }, false));

      let result;
      subject.createEstimate$.subscribe((res) => {
        result = res;
      });

      expect(result.payload.workBreakdownTreeList[0].color).toEqual(wbsReferenceTrees[0].color);
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should display red toaster when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.saveEstimateError')
        .and.returnValue('Failed to save estimate');

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems),
      });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreateError('error') }));
      expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
    });
  });

  describe('editEstimate$', () => {
    it('should emit an action labor units changed when edit na mechanical v2 estimate success and labor units is changed', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          estimateList: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1' } }));

      actions$ = hot('-a', {
        a: new EditEstimate(
          <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          },
          false
        ),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: new EstimateEdited(<any>{
            id: 'estimate-id-1',
          }),
          b: new LaborUnitsChanged(
            <any>{
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
              region: 'US',
              industry: DiscriminatorIndustry.Mechanical,
              version: 2,
            },
            LaborUnits.TrimbleLabor
          ),
        })
      );
    });

    it('should change labor saving status true when edit na mechanical v2 estimate labor units is not changed', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          estimateList: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1' } }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      actions$ = hot('-a', {
        a: new EditEstimate(
          <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          },
          false
        ),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: new EstimateEdited(<any>{
            id: 'estimate-id-1',
          }),
          b: new ChangeLaborSavingStatus(false),
        })
      );
    });

    it('should change labor saving status true when edit na mechanical v1 estimate', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          estimateList: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1' } }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      actions$ = hot('-a', {
        a: new EditEstimate(
          <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 1,
          },
          false
        ),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: new EstimateEdited(<any>{
            id: 'estimate-id-1',
          }),
          b: new ChangeLaborSavingStatus(false),
        })
      );
    });

    it('should change labor saving status true when edit na electrical v2 estimate', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          estimateList: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1' } }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      actions$ = hot('-a', {
        a: new EditEstimate(
          <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Electrical,
            version: 2,
          },
          false
        ),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: new EstimateEdited(<any>{
            id: 'estimate-id-1',
          }),
          b: new ChangeLaborSavingStatus(false),
        })
      );
    });

    it('should change labor saving status true when edit uk estimate', () => {
      const store = TestBed.inject(Store) as MockStore;
      store.setState({
        estimates: {
          estimateList: [
            {
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor,
            },
          ],
        },
      });
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1' } }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      actions$ = hot('-a', {
        a: new EditEstimate(
          <any>{
            id: 'estimate-id-1',
            region: 'UK',
          },
          false
        ),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: new EstimateEdited(<any>{
            id: 'estimate-id-1',
          }),
          b: new ChangeLaborSavingStatus(false),
        })
      );
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(createEstimateResponse);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: new EditEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems),
      });

      expect(subject.editEstimate$).toBeObservable(hot('-a', { a: new EditEstimateError('error') }));
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(editedEstimateResponse);
      const featureScheduleItems = false;
      actions$ = of(new EditEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems));

      subject.editEstimate$.subscribe((res) => {
        const response = res;
      });

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('revertEditedEstimateLaborUnits$', () => {
    it('should return edit success action when revert labor units changing success', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id' } }));

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: new RevertEditedEstimateLaborUnits(<any>{ id: 'estimate-id' }, featureScheduleItems),
      });

      expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('--(a)', { a: new EstimateEdited(<any>{ id: 'estimate-id' }) })
      );
    });

    it('should return edit error action when revert labor units changing failed', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(createEstimateResponse);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: new RevertEditedEstimateLaborUnits(<any>{ id: 'estimate-id' }, featureScheduleItems),
      });

      expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(hot('-a', { a: new EditEstimateError('error') }));
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(editedEstimateResponse);
      const featureScheduleItems = false;
      actions$ = of(new RevertEditedEstimateLaborUnits(<any>{ id: 'estimate-id' }, featureScheduleItems));

      subject.revertEditedEstimateLaborUnits$.subscribe((res) => {
        const response = res;
      });

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('deleteEstimate$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const deleteEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);

      actions$ = hot('-a', { a: new EstimateDelete('estimate-id') });

      expect(subject.deleteEstimate$).toBeObservable(hot('-a', { a: new EstimateDeleteError('error') }));
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const deleteEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);
      actions$ = of(new EstimateDelete('estimate-id'));

      subject.deleteEstimate$.subscribe((res) => {
        const response = res;
      });

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('deleteAllEstimatesForProject$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;

      const deleteAllEstimatesResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: new DeleteAllEstimatesForProject('proj_123') });

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: new DeleteAllEstimatesForProjectError('error') })
      );
    });

    it('should call estimate data service and return the project id if successful', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(EstimatesEffects);
      const deleteAllEstimatesResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: new DeleteAllEstimatesForProject('proj_123') });

      subject.deleteAllEstimatesForProject$.subscribe((res) => {
        const response = res;
      });

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: new DeleteAllEstimatesForProjectSuccess('proj_123') })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
