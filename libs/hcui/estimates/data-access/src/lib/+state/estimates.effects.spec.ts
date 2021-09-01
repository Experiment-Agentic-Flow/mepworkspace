import { DataPersistence } from '@nrwl/angular';
import { DiscriminatorIndustry, LaborUnits, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { DuplicateEstimateViewModel, Estimate } from '../models';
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
import { Type } from '@angular/core';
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
  EditEstimateStatus,
  EditEstimateError,
  DuplicateEstimate,
  DuplicateEstimateError,
  EstimateDelete,
  EstimateDeleteError,
  EstimateDuplicated,
  LaborUnitsChanged,
  ChangeLaborSavingStatus,
  RevertEditedEstimateLaborUnits,
  EstimatesLoaded,
  LoadEstimate,
  LoadEstimateSuccess,
} from './estimates.actions';
import { StateService } from '../application-services/state.service';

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
      duplicateEstimate(estimateViewModel: DuplicateEstimateViewModel) {},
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

    const stateServiceStub: StateService = <any>{
      getReferenceDataByFilter(){}
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), HttpClientTestingModule],
      providers: [
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateDataService, useFactory: () => MockService(EstimateDataService) },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useFactory: () => stateServiceStub },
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
    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should emit an error action when there has been error retrieving estimates', () => {
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

        const createEstimateResponse = cold('#', null, 'error');
        spyOn(serviceStub, 'getEstimates').and.returnValue(createEstimateResponse);

        actions$ = hot('-a', { a: new LoadEstimates(testData.isNewEstimatesFeatureEnabled) });
        expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
        expect(console.error).toHaveBeenCalledTimes(2);
      });
    });

    it('should emit a LoadEstimateSuccess action with the payload of the retrieved estimate that includes the drawing thumbnail Uri', () => {
      const estimateServiceStub = TestBed.inject(EstimateService);
      estimateServiceStub.getEstimate = () => cold('-a|', { a: { id: 'estimate-1' } });

      estimateServiceStub.getFirstDrawingForEstimate = () => cold('-a|', { a: { thumbnailPath: 'thumb-url' } });

      actions$ = hot('-a', { a: new LoadEstimate('estimate-id-1') });
      expect(subject.loadEstimate$).toBeObservable(
        hot('--a', {
          a: new LoadEstimateSuccess(<any>{
            id: 'estimate-1',
            firstDrawingThumbUri: 'thumb-url',
            firstDrawingRotation: undefined,
          }),
        })
      );
    });

    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should emit an EstimatesLoaded action after success retrieving estimates that not includes the workBreakdownTreeList', () => {
        const createdEstimateResponse = of([
          <any>{
            id: 'estimate-1',
            industry: DiscriminatorIndustry.Mechanical,
            region: 'UK',
            workBreakdownTreeList: [],
          },
        ]);
        const wbsReferenceData = <any>{
          treeId: 'treeId',
          treeName: 'WorkBreakdown',
          color: 'red',
        };

        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
        const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(createdEstimateResponse);

        const stateService: StateService = TestBed.inject(StateService);
        const stateServiceSpy = spyOn(stateService, 'getReferenceDataByFilter').and.returnValue(of([wbsReferenceData]));

        actions$ = of(new LoadEstimates(testData.isNewEstimatesFeatureEnabled));

        let result;
        subject.loadEstimates$.subscribe((res) => {
          result = res;
        });

        expect(serviceSpy).toHaveBeenCalled();
        expect(stateServiceSpy).toHaveBeenCalled();
        expect(result.payload[0].workBreakdownTreeList).toEqual([
          <WorkBreakdownTree>{ id: wbsReferenceData.treeId, name: wbsReferenceData.treeName, color: wbsReferenceData.color },
        ]);
      });
    });

    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should emit an EstimatesLoaded action after success retrieving estimates that includes the workBreakdownTreeList', () => {
        const data = [
          <any>{
            id: 'estimate-1',
            workBreakdownTreeList: [
              <WorkBreakdownTree>{
                id: 'treeId',
                name: 'workBreakdown',
                color: 'red',
              },
            ],
          },
        ];
        const createdEstimateResponse = cold('a', { a: data });

        const stateService: StateService = TestBed.inject(StateService);
        const stateServiceSpy = spyOn(stateService, 'getReferenceDataByFilter');

        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
        const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(createdEstimateResponse);

        actions$ = hot('-a', { a: new LoadEstimates(testData.isNewEstimatesFeatureEnabled) });

        expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoaded(<any>data) }));
        expect(stateServiceSpy).not.toHaveBeenCalled();
        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should call different services based on NewEstimates feature flag', () => {
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
        const subject = TestBed.inject(EstimatesEffects);
        const serviceSpy = spyOn(serviceStub, 'getEstimates').and.returnValue(of([]));
        actions$ = of(new LoadEstimates(testData.isNewEstimatesFeatureEnabled));

        subject.loadEstimates$.subscribe((res) => {
          const response = res;
        });

        expect(serviceSpy).toHaveBeenCalled();
      });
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
    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should emit actions for estimate created, with the payload of the created estimate when isNewEstimatesFeatureEnabled is ${testData.isNewEstimatesFeatureEnabled}', () => {
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

        const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
        spyOn(serviceStub, 'createEstimate').and.callFake((estimate) => {
          if (estimate.id === 'estimate-id') return createdEstimateResponse;
        });
        const featureScheduleItems = false;
        actions$ = hot('-a', {
          a: new CreateEstimate(
            <any>{ id: 'estimate-id' },
            featureScheduleItems,
            testData.isNewEstimatesFeatureEnabled
          ),
        });

        expect(subject.createEstimate$).toBeObservable(
          hot('-a', { a: new EstimateCreated(<any>{ id: 'estimate-id' }) })
        );
      });
    });

    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false, consoleErrorCalls: 2 },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, consoleErrorCalls: 1 },
    ].forEach((testData) => {
      it('should emit an error action when there has been error creating an estimate', () => {
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

        const createEstimateResponse = cold('#', null, 'error');
        spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);

        const featureScheduleItems = false;
        actions$ = hot('-a', {
          a: new CreateEstimate(
            <any>{ id: 'estimate-id' },
            featureScheduleItems,
            testData.isNewEstimatesFeatureEnabled
          ),
        });

        expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreateError('error') }));
        expect(console.error).toHaveBeenCalledTimes(testData.consoleErrorCalls);
      });
    });

    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should call different services based on NewEstimates feature flag', () => {
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
        const subject = TestBed.inject(EstimatesEffects);
        const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
        const serviceSpy = spyOn(serviceStub, 'createEstimate').and.returnValue(createdEstimateResponse);
        const featureScheduleItems = false;
        actions$ = of(
          new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems, testData.isNewEstimatesFeatureEnabled)
        );

        subject.createEstimate$.subscribe((res) => {
          const response = res;
        });

        expect(serviceSpy).toHaveBeenCalled();
      });
    });

    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
    ].forEach((testData) => {
      it('should set the color on each wbsReferenceTree before EstimateCreated action is dispatched', () => {
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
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
          new CreateEstimate(
            <any>{ id: '12345', workBreakdownTreeList: wbsReferenceTrees },
            false,
            testData.isNewEstimatesFeatureEnabled
          )
        );

        let result;
        subject.createEstimate$.subscribe((res) => {
          result = res;
        });

        expect(result.payload.workBreakdownTreeList[0].color).toEqual(wbsReferenceTrees[0].color);
        expect(serviceSpy).toHaveBeenCalled();
      });

    it('should display red toaster when there has been error creating an estimate and NewEstimates feature flag is enabled', () => {
      const serviceStub = TestBed.inject(EstimateDataService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(serviceStub, 'createEstimate').and.returnValue(createEstimateResponse);
      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimates.createEstimateError')
        .and.returnValue('Failed to save estimate');

      const featureScheduleItems = false;
      const featureNewEstimates = true;
      actions$ = hot('-a', {
        a: new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems, featureNewEstimates),
      });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreateError('error') }));
      expect(toastService.error).toHaveBeenCalledWith('Failed to save estimate');
    });
  });

  describe('editEstimate$', () => {
    [
      { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
      { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
    ].forEach((testData) => {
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
        const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
        spyOn(serviceStub, <any>testData.methodName).and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id-1' } }));

        actions$ = hot('-a', {
          a: new EditEstimate(
            <any>{
              id: 'estimate-id-1',
              laborUnits: LaborUnits.MCAALabor,
              region: 'US',
              industry: DiscriminatorIndustry.Mechanical,
              version: 2,
            },
            false,
            testData.isNewEstimatesFeatureEnabled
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

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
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
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(
            cold('-b|', { b: <any>{ id: 'estimate-id-1' } })
          );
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
              false,
              testData.isNewEstimatesFeatureEnabled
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
          expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully.');
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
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
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(
            cold('-b|', { b: <any>{ id: 'estimate-id-1' } })
          );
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
              false,
              testData.isNewEstimatesFeatureEnabled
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
          expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully.');
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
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
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(
            cold('-b|', { b: <any>{ id: 'estimate-id-1' } })
          );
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
              false,
              testData.isNewEstimatesFeatureEnabled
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
          expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully.');
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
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
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(
            cold('-b|', { b: <any>{ id: 'estimate-id-1' } })
          );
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
              false,
              testData.isNewEstimatesFeatureEnabled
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
          expect(toastService.success).toHaveBeenCalledWith('Estimate edited successfully.');
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should emit an error action when there has been error editing an estimate', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

          const createEstimateResponse = cold('#', null, 'error');
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(createEstimateResponse);

          const featureScheduleItems = false;
          actions$ = hot('-a', {
            a: new EditEstimate(
              <any>{ id: 'estimate-id' },
              featureScheduleItems,
              testData.isNewEstimatesFeatureEnabled
            ),
          });

          expect(subject.editEstimate$).toBeObservable(hot('-a', { a: new EditEstimateError('error') }));
          expect(console.error).toHaveBeenCalledTimes(2);
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should call different services based on NewEstimates feature flag', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          const subject = TestBed.inject(EstimatesEffects);
          const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
          const serviceSpy = spyOn(serviceStub, <any>testData.methodName).and.returnValue(editedEstimateResponse);
          const featureScheduleItems = false;
          actions$ = of(
            new EditEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems, testData.isNewEstimatesFeatureEnabled)
          );

          subject.editEstimate$.subscribe((res) => {
            const response = res;
          });

          expect(serviceSpy).toHaveBeenCalled();
        });
      });
    });

    describe('revertEditedEstimateLaborUnits$', () => {
      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should return edit success action when revert labor units changing success', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id' } }));

          const featureScheduleItems = false;
          actions$ = hot('-a', {
            a: new RevertEditedEstimateLaborUnits(
              <any>{ id: 'estimate-id' },
              featureScheduleItems,
              testData.isNewEstimatesFeatureEnabled
            ),
          });

          expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
            hot('--(a)', { a: new EstimateEdited(<any>{ id: 'estimate-id' }) })
          );
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should return edit error action when revert labor units changing failed', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

          const createEstimateResponse = cold('#', null, 'error');
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(createEstimateResponse);

          const featureScheduleItems = false;
          actions$ = hot('-a', {
            a: new RevertEditedEstimateLaborUnits(
              <any>{ id: 'estimate-id' },
              featureScheduleItems,
              testData.isNewEstimatesFeatureEnabled
            ),
          });

          expect(subject.revertEditedEstimateLaborUnits$).toBeObservable(
            hot('-a', { a: new EditEstimateError('error') })
          );
          expect(console.error).toHaveBeenCalledTimes(2);
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should call different services based on NewEstimates feature flag', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          const subject = TestBed.inject(EstimatesEffects);
          const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
          const serviceSpy = spyOn(serviceStub, <any>testData.methodName).and.returnValue(editedEstimateResponse);
          const featureScheduleItems = false;
          actions$ = of(
            new RevertEditedEstimateLaborUnits(
              <any>{ id: 'estimate-id' },
              featureScheduleItems,
              testData.isNewEstimatesFeatureEnabled
            )
          );

          subject.revertEditedEstimateLaborUnits$.subscribe((res) => {
            const response = res;
          });

          expect(serviceSpy).toHaveBeenCalled();
        });
      });
    });

    describe('editEstimateStatus$', () => {
      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should return EstimateEdited action with estimate object on EditEstimateStatus success', () => {
          const estimate = <any>{ id: 'id112', status: 'Won' };

          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          spyOn(serviceStub, <any>testData.methodName).and.returnValue(cold('a', { a: estimate }));

          const toastService = TestBed.inject(ToastService);
          const toastSpy = spyOn(toastService, 'success');

          const translocoService = TestBed.inject(TranslocoService);
          const translocoSpy = spyOn(translocoService, 'translate');

          const featureScheduleItems = false;
          actions$ = hot('a', {
            a: new EditEstimateStatus(estimate, featureScheduleItems, testData.isNewEstimatesFeatureEnabled),
          });

          expect(subject.editEstimateStatus$).toBeObservable(hot('a', { a: new EstimateEdited(estimate) }));
          expect(toastSpy).toHaveBeenCalled();
          expect(translocoSpy).toHaveBeenCalledTimes(1);
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should emit an error action when there has been error on editing the estimate', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

          spyOn(serviceStub, <any>testData.methodName).and.returnValue(cold('#', {}, 'error'));

          const estimate = <any>{ id: 'id112', status: 'Won' };

          const featureScheduleItems = false;
          actions$ = hot('a', {
            a: new EditEstimateStatus(estimate, featureScheduleItems, testData.isNewEstimatesFeatureEnabled),
          });

          expect(subject.editEstimateStatus$).toBeObservable(hot('a', { a: new EditEstimateError('error') }));
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false, methodName: 'createEstimate' },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true, methodName: 'updateEstimate' },
      ].forEach((testData) => {
        it('should call different services based on NewEstimates feature flag', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          const subject = TestBed.inject(EstimatesEffects);
          const editedEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
          const serviceSpy = spyOn(serviceStub, <any>testData.methodName).and.returnValue(editedEstimateResponse);
          const featureScheduleItems = false;
          actions$ = of(
            new EditEstimateStatus(
              <any>{ id: 'estimate-id' },
              featureScheduleItems,
              testData.isNewEstimatesFeatureEnabled
            )
          );

          subject.editEstimateStatus$.subscribe((res) => {
            const response = res;
          });

          expect(serviceSpy).toHaveBeenCalled();
        });
      });
    });

    describe('deleteEstimate$', () => {
      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
      ].forEach((testData) => {
        it('should emit an error action when there has been error deleting an estimate', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

          const deleteEstimateResponse = cold('#', null, 'error');
          spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);

          actions$ = hot('-a', { a: new EstimateDelete('estimate-id', testData.isNewEstimatesFeatureEnabled) });

          expect(subject.deleteEstimate$).toBeObservable(hot('-a', { a: new EstimateDeleteError('error') }));
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
      ].forEach((testData) => {
        it('should call different services based on NewEstimates feature flag', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          const subject = TestBed.inject(EstimatesEffects);
          const deleteEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
          const serviceSpy = spyOn(serviceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);
          actions$ = of(new EstimateDelete('estimate-id', testData.isNewEstimatesFeatureEnabled));

          subject.deleteEstimate$.subscribe((res) => {
            const response = res;
          });

          expect(serviceSpy).toHaveBeenCalled();
        });
      });
    });

    describe('duplicateEstimate$', () => {
      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
      ].forEach((testData) => {
        it('should emit EstimateDuplicated action when estimate is duplicated successfully', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

          const duplicateEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
          spyOn(serviceStub, 'duplicateEstimate').and.returnValue(duplicateEstimateResponse);

          actions$ = hot('-a', {
            a: new DuplicateEstimate(<any>{ id: 'estimate-id' }, testData.isNewEstimatesFeatureEnabled),
          });

          expect(subject.duplicateEstimate$).toBeObservable(
            hot('-a', { a: new EstimateDuplicated(<any>{ id: 'estimate-id' }, <any>{ id: 'estimate-id' }) })
          );
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
      ].forEach((testData) => {
        it('should emit an error action when there has been error duplicating an estimate', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);

          const duplicateEstimateResponse = cold('#', null, 'error');
          spyOn(serviceStub, 'duplicateEstimate').and.returnValue(duplicateEstimateResponse);

          actions$ = hot('-a', {
            a: new DuplicateEstimate(
              new DuplicateEstimateViewModel('id1', 'username', 'en'),
              testData.isNewEstimatesFeatureEnabled
            ),
          });

          expect(subject.duplicateEstimate$).toBeObservable(hot('-a', { a: new DuplicateEstimateError('error') }));
        });
      });

      [
        { service: EstimateService, isNewEstimatesFeatureEnabled: false },
        { service: EstimateDataService, isNewEstimatesFeatureEnabled: true },
      ].forEach((testData) => {
        it('should call different services based on NewEstimates feature flag', () => {
          const serviceStub = TestBed.inject(testData.service as Type<EstimateService | EstimateDataService>);
          const subject = TestBed.inject(EstimatesEffects);
          const duplicateEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
          const serviceSpy = spyOn(serviceStub, 'duplicateEstimate').and.returnValue(duplicateEstimateResponse);
          actions$ = of(new DuplicateEstimate(<any>{ id: 'estimate-id' }, testData.isNewEstimatesFeatureEnabled));

          subject.duplicateEstimate$.subscribe((res) => {
            const response = res;
          });

          expect(serviceSpy).toHaveBeenCalled();
        });
      });
    });
  });
})
});
