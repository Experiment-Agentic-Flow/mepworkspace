import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot, cold } from '@nrwl/angular/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

import { DiscriminatorIndustry, LaborUnits, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { ToastService } from '@hcworkspace/utils-common';

import { Estimate } from '../models';
import * as EstimateActions from './estimates.actions';
import { EstimateDataService } from '../services/estimate-data.service';
import { EstimatesEffects } from './estimates.effects';
import { EstimatesFacade } from './estimates.facade';
import { EstimateService } from '../services/estimate.service';

describe('EstimatesEffects', () => {
  let actions$: Observable<any>;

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
      get allEstimates$() {
         return EMPTY;
      }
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
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        EstimatesEffects,
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
    });

    spyOn(console, 'error');
  });

  it('should be created', () => {
    const effects = TestBed.inject(EstimatesEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadEstimates$', () => {
    it('should emit an error action when there has been error retrieving estimates', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should emit a LoadEstimateSuccess action with the payload of the retrieved estimate that includes the drawing thumbnail Uri', () => {
      const estimateService = TestBed.inject(EstimateService);

      const createEstimateResponse = cold('-a|', { a: <any>{ id: 'estimate-1' } }, null);
      spyOn(estimateService, 'getEstimate').and.returnValue(createEstimateResponse);

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', { a: EstimateActions.loadEstimate({ id: 'estimate-1' }) });
      expect(subject.loadEstimate$).toBeObservable(
        hot('--a', {
          a: EstimateActions.loadEstimateSuccess({
            estimate: <any>{
              id: 'estimate-1',
            },
          }),
        })
      );
    });

    it('should emit an EstimatesLoaded action after success retrieving estimates', () => {
      const subject = TestBed.inject(EstimatesEffects);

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

      actions$ = hot('-a', { a: EstimateActions.loadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesSuccess({ estimates: <any>estimateResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(of([]));
      actions$ = of(EstimateActions.loadEstimates());

      subject.loadEstimates$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('load thumbmails$', () => {
    it('should emit an error action when there has been an error retrieving thumbnails', () => {
      const estimateServiceStub = TestBed.inject(EstimateService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(estimateServiceStub, 'getThumbNails').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadThumbNails({ estimateIds: ['a', 'b'] }) });
      expect(subject.loadThumbNails$).toBeObservable(
        hot('-a', { a: EstimateActions.loadEstimatesFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should emit a thumbnails loaded action after success retieving thumbnails', () => {
      const estimateServiceStub = TestBed.inject(EstimateService);
      const subject = TestBed.inject(EstimatesEffects);

      const data = [{ id: 'estimate-id' }];

      const createdEstimateResponse = cold('a', { a: <any>data });
      spyOn(estimateServiceStub, 'getThumbNails').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.loadThumbNails({ estimateIds: ['a', 'b'] }) });
      expect(subject.loadThumbNails$).toBeObservable(
        hot('-a', { a: EstimateActions.loadThumbNailsSuccess({ drawingViews: <any>data }) })
      );
    });
  });

  describe('createEstimate$', () => {
    it('should emit actions for estimate created, with the payload of the created estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);
      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' }, featureScheduleItems }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{ id: 'estimate-id' } }) })
      );
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' }, featureScheduleItems }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);
      const featureScheduleItems = false;
      actions$ = of(EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' }, featureScheduleItems }));

      subject.createEstimate$.subscribe();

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

      actions$ = of(
        EstimateActions.createEstimate({
          estimate: <any>{ id: '12345', workBreakdownTreeList: wbsReferenceTrees },
          featureScheduleItems: false,
        })
      );

      let result;
      subject.createEstimate$.subscribe((res) => {
        result = res;
      });

      expect(result.estimate.workBreakdownTreeList[0].color).toEqual(wbsReferenceTrees[0].color);
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should display red toaster when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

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
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' }, featureScheduleItems }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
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
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1', laborUnits: LaborUnits.MCAALabor } }));

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor }]));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          },
          featureScheduleItems: false,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: <any>{
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor
            },
          }),
          b: EstimateActions.changeLaborUnits({
            estimate: <any>{
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
              region: 'US',
              industry: DiscriminatorIndustry.Mechanical,
              version: 2,
            },
            oldLaborUnits: LaborUnits.TrimbleLabor,
          }),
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
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor } }));
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.editEstimateStatus')
        .and.returnValue('Estimate edited successfully.');

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([{ id: 'estimate-id-1', laborUnits: LaborUnits.TrimbleLabor }]));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 2,
          },
          featureScheduleItems: false,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: <any>{
              id: 'estimate-id-1',
              laborUnits: LaborUnits.TrimbleLabor
            },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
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

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.MCAALabor,
            region: 'US',
            industry: DiscriminatorIndustry.Mechanical,
            version: 1,
          },
          featureScheduleItems: false,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: <any>{
              id: 'estimate-id-1',
            },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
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

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: <any>{
            id: 'estimate-id-1',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Electrical,
            version: 2,
          },
          featureScheduleItems: false,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: <any>{
              id: 'estimate-id-1',
            },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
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

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({
          estimate: <any>{
            id: 'estimate-id-1',
            region: 'UK',
          },
          featureScheduleItems: false,
        }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('--(ab)', {
          a: EstimateActions.editEstimateSuccess({
            estimate: <any>{
              id: 'estimate-id-1',
            },
          }),
          b: EstimateActions.changeLaborSavingStatus({ change: false }),
        })
      );
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(createEstimateResponse);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

      const subject = TestBed.inject(EstimatesEffects);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: EstimateActions.editEstimate({ estimate: <any>{ id: 'estimate-id' }, featureScheduleItems }),
      });

      expect(subject.editEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const editedEstimateResponse = of(<any>{ id: 'estimate-id' });
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(editedEstimateResponse);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimatesFacade, 'allEstimates$').and.returnValue(of([]));

      const subject = TestBed.inject(EstimatesEffects);

      actions$ = of(
        EstimateActions.editEstimate({
          estimate: <any>{
            id: 'estimate-id',
            laborUnits: LaborUnits.TrimbleLabor,
            region: 'US',
            industry: DiscriminatorIndustry.Electrical,
            version: 2,
          },
          featureScheduleItems: false,
        })
      );

      const emits = [];
      subject.editEstimate$.subscribe((res) => emits.push(res));

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('revertEditedEstimateLaborUnits$', () => {
    it('should return edit success action when revert labor units changing success', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      spyOn(serviceStub, 'updateEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id' } }));

      const subject = TestBed.inject(EstimatesEffects);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: EstimateActions.revertEditedEstimateLaborUnits({
          estimate: <any>{ id: 'estimate-id' },
          featureScheduleItems,
        }),
      });

      expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('--(a)', { a: EstimateActions.editEstimateSuccess({ estimate: <any>{ id: 'estimate-id' } }) })
      );
    });

    it('should return edit error action when revert labor units changing failed', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'updateEstimate').and.returnValue(createEstimateResponse);

      const subject = TestBed.inject(EstimatesEffects);

      const featureScheduleItems = false;
      actions$ = hot('-a', {
        a: EstimateActions.revertEditedEstimateLaborUnits({
          estimate: <any>{ id: 'estimate-id' },
          featureScheduleItems,
        }),
      });

      expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
        hot('-a', { a: EstimateActions.editEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(2);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'updateEstimate').and.returnValue(editedEstimateResponse);
      const featureScheduleItems = false;
      actions$ = of(
        EstimateActions.revertEditedEstimateLaborUnits({ estimate: <any>{ id: 'estimate-id' }, featureScheduleItems })
      );

      subject.revertEditedEstimateLaborUnits$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('deleteEstimate$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);

      const deleteEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);

      actions$ = hot('-a', { a: EstimateActions.deleteEstimate({ id: 'estimate-id' }) });

      expect(subject.deleteEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.deleteEstimateFailure({ error: 'error' }) })
      );
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(EstimatesEffects);
      const deleteEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);
      actions$ = of(EstimateActions.deleteEstimate({ id: 'estimate-id' }));

      subject.deleteEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('deleteAllEstimatesForProject$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(EstimatesEffects);
      const deleteAllEstimatesResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: EstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: EstimateActions.deleteAllEstimatesForProjectFailure({ error: 'error' }) })
      );
    });

    it('should call estimate data service and return the project id if successful', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(EstimatesEffects);
      const deleteAllEstimatesResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: EstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      subject.deleteAllEstimatesForProject$.subscribe();

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: EstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_123' }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
