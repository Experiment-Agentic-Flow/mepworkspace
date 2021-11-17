import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { EstimateActions, EstimateDataService } from '@hcworkspace/shared/estimates/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of } from 'rxjs';
import * as HcuiEstimateActions from './estimates.actions';
import { HcuiEstimatesEffects } from './estimates.effects';
import { HcuiEstimatesFacade } from './estimates.facade';

describe('HcuiEstimatesEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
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
        HcuiEstimatesEffects,
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useFactory: () => MockService(ToastService, { success() {}, error() {} }) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        {
          provide: HcuiEstimatesFacade,
          useFactory: () =>
            MockService(HcuiEstimatesFacade, <any>{
              setFinalPricingCheckInProgress: () => {},
              raiseApiError: () => {},
              get allEstimates$() {
                return EMPTY;
              },
            }),
        },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });

    spyOn(console, 'error');
  });

  it('should be created', () => {
    const effects = TestBed.inject(HcuiEstimatesEffects);
    expect(effects).toBeTruthy();
  });

  describe('createEstimate$', () => {
    it('should emit actions for estimate created, with the payload of the created estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(HcuiEstimatesEffects);

      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);
      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateSuccess({ estimate: <any>{ id: 'estimate-id' } }) })
      );
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(HcuiEstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(console.error).toHaveBeenCalledTimes(1);
    });

    it('should call EstimateDataService', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      const serviceSpy = spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);

      actions$ = of(EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }));
      subject.createEstimate$.subscribe();

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should set the color on each wbsReferenceTree before EstimateCreated action is dispatched', () => {
      const serviceStub = TestBed.inject(EstimateDataService);
      const subject = TestBed.inject(HcuiEstimatesEffects);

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
      const subject = TestBed.inject(HcuiEstimatesEffects);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.saveEstimateError')
        .and.returnValue('Failed to save estimate');

      actions$ = hot('-a', {
        a: EstimateActions.createEstimate({ estimate: <any>{ id: 'estimate-id' } }),
      });

      expect(subject.createEstimate$).toBeObservable(
        hot('-a', { a: EstimateActions.createEstimateFailure({ error: 'error' }) })
      );
      expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
    });
  });

  describe('deleteAllEstimatesForProject$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const deleteAllEstimatesResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProjectFailure({ error: 'error' }) })
      );
    });

    it('should call estimate data service and return the project id if successful', () => {
      const serviceStub = TestBed.inject(EstimateDataService) as EstimateDataService;
      const subject = TestBed.inject(HcuiEstimatesEffects);
      const deleteAllEstimatesResponse = cold('a', { a: true });
      const serviceSpy = spyOn(serviceStub, 'deleteAllEstimatesForProject').and.returnValue(deleteAllEstimatesResponse);

      actions$ = hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: 'proj_123' }) });

      subject.deleteAllEstimatesForProject$.subscribe();

      expect(subject.deleteAllEstimatesForProject$).toBeObservable(
        hot('-a', { a: HcuiEstimateActions.deleteAllEstimatesForProjectSuccess({ projectId: 'proj_123' }) })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });
  });
});
