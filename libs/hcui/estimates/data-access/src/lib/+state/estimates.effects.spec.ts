import { RestEstimateService } from '../services/rest-estimate.service';
import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';

import { EstimatesEffects } from './estimates.effects';
import { LoadEstimates, EstimatesLoaded, EstimateCreated, CreateEstimate, EditEstimate, EstimateEdited, EstimatesLoadError, EstimateCreateError, LoadEstimate, LoadEstimateError, LoadEstimateSuccess, EstimateLaborUpdated, FetchThumbNails, ThumbNailsLoaded, ApiErrorEstimates, TransferWonEstimate, ReloadEstimate, EstimateTransferError, EditEstimateStatus, EditEstimateError, LoadEstimateFinalPricing, EstimateFinalPricingLoaded, EstimateDeleted, DuplicateEstimate, DuplicateEstimateError, EstimateDelete, EstimateDeleteError, EstimateDuplicated } from './estimates.actions';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DuplicateEstimateViewModel, Estimate } from '../models'
import { ToastService } from '@hcworkspace/utils-common';
import { provideMockStore } from '@ngrx/store/testing';
import { StateService } from '@hcworkspace/persist';
import { TranslocoService } from '@ngneat/transloco';
import { EstimatesFacade } from './estimates.facade';

describe('EstimatesEffects', () => {
  let actions$: Observable<any>;
  let subject: EstimatesEffects;

  beforeEach(() => {
    const restEstimateServiceStub: RestEstimateService = <any>{
      createEstimate(estimate: Estimate) { },
      getEstimate() { },
      getThumbNails(a) {},
      getEstimates() { },
      getFirstDrawingForEstimate() { },
      get loadEstimates$() {return;},
      transferEstimateToContractManagement() {},
      duplicateEstimate(estimateViewModel: DuplicateEstimateViewModel) {},
      deleteEstimate(estimateId: string) {}
    };

    const stateServiceStub: StateService = <any>{
      getFinalPricing: () => {},
      createLuckinsCustomer: () => {},
      createContractManagementDb: () => {}
    }

    const estimatesFacade: StateService = <any>{
      setFinalPricingCheckInProgress: () => {},
      raiseApiError : () => {}
    }

    const toastServiceStub = <any>{
      success() { },
      error() { }
    }

    const initialState = {
      estimates: {
        estimateList: [<any>{ id: 'id112', status: 'Pending' }]
      }
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate() { },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        HttpClientTestingModule
      ],
      providers: [
        { provide: RestEstimateService, useFactory: () => restEstimateServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        EstimatesEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ]
    });

    subject = TestBed.inject(EstimatesEffects);
  });

  describe('loadEstimates$', () => {
    it('should emit an error action when there has been error retrieving estimates', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new LoadEstimates() });
      expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
    });

    it('should emit a EstimatesLoaded action after success retrieving estimates', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      const data = [{ id: 'estimate-1' }, { id: 'estimate-2' }];
      const createdEstimateResponse = cold('a', { a: data });

      spyOn(restEstimateServiceStub, 'getEstimates').and.returnValue( createdEstimateResponse );

      actions$ = hot('-a', { a: new LoadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoaded(<any>data) }));
    });
  });

  describe('load thumbmails$', () => {
    it('should emit an error action when there has been an error retrieving thumbnails', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'getThumbNails').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new FetchThumbNails(['a', 'b']) });
      expect(subject.loadThumbNails$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
    });

    it('should emit a thumbnails loaded action after success retieving thumbnails', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const data = [{ id: 'estimate-id' }];

      const createdEstimateResponse = cold('a', { a: <any>data });
      spyOn(restEstimateServiceStub, 'getThumbNails').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: new FetchThumbNails(['a', 'b']) });
      expect(subject.loadThumbNails$).toBeObservable(hot('-a', { a: new ThumbNailsLoaded( <any>data ) }));
    })
  });

  describe('createEstimate$', () => {
    it('should emit actions for estimate created, with the payload of the created estimate', () => {

      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(restEstimateServiceStub, 'createEstimate').and.callFake((estimate) => {
        if (estimate.id === 'estimate-id') return createdEstimateResponse;
      });
      const featureScheduleItems = false;
      actions$ = hot('-a', { a: new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems) });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreated(<any>{ id: 'estimate-id' }) }));
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      const featureScheduleItems = false;
      actions$ = hot('-a', { a: new CreateEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems) });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreateError('error') }));
    });
  });


  describe('editEstimate$', () => {
    it('should emit a success action after a successful update of an estimate ', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService,'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id' } }));

      const featureScheduleItems = false;
      actions$ = hot('-a', { a: new EditEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems) });
      expect(subject.editEstimate$).toBeObservable(hot('--(ab)', { a: new EstimateEdited(<any>{ id: 'estimate-id' }), b: new EstimateLaborUpdated() })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error editing an estimate', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      const featureScheduleItems = false;
      actions$ = hot('-a', { a: new EditEstimate(<any>{ id: 'estimate-id' }, featureScheduleItems) });

      expect(subject.editEstimate$).toBeObservable(hot('-a', { a: new EditEstimateError('error') }));
    });
  });

  // UT FIX TODO
  // it('should emit an error action when there has been error updating an estimate', () => {
  //   const restEstimateServiceStub = TestBed.inject(RestEstimateService);

  //   const createEstimateResponse = cold('#', null, 'error');
  //   spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(createEstimateResponse);

  //   actions$ = hot('-a', { a: new EditEstimate(<any>{ id: 'estimate-id'}, 'estimate-id') });

  //   expect(subject.editEstimate$).toBeObservable(hot('-a', { a: new EstimateEditedError('error') }));
  // });
  // });

  // deactivated. I'm seeing build errors in bamboo related to this test
  describe('loadEstimate$', () => {
    it('should emit an error action when there has been error retrieving estimate', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      restEstimateServiceStub.getEstimate = () => cold('#', null, 'error');

      actions$ = hot('-a', { a: new LoadEstimate('estimate-id') });
      expect(subject.loadEstimate$).toBeObservable(hot('-a', { a: new LoadEstimateError('error') }));
    });

    it('should emit a LoadEstimateSuccess action with the payload of the retrieved estimate that includes the drawing thumbnail Uri', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      restEstimateServiceStub.getEstimate = () => cold('-a|', { a: { id: 'estimate-1' } });

      restEstimateServiceStub.getFirstDrawingForEstimate = () => cold('-a|', { a: { thumbnailPath: 'thumb-url' } });

      actions$ = hot('-a', { a: new LoadEstimate('estimate-id-1') });
      expect(subject.loadEstimate$).toBeObservable(
        hot('--a', { a: new LoadEstimateSuccess(<any>{ id: 'estimate-1', firstDrawingThumbUri: 'thumb-url', firstDrawingRotation: undefined }) })
      )

    });
  });

  describe('transferWonEstimate$', () => {
    it('should return EditEstimate action with estimate object and Won status when the estimate is successfully transferred', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      spyOn(restEstimateServiceStub, 'transferEstimateToContractManagement').and.returnValue(cold('a', { a: true }));

      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService,'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const estimate = <any>{ id: 'id112', status: 'Won' };
      const featureScheduleItems = false;
      actions$ = hot('a', { a: new TransferWonEstimate(estimate, 'Lost', featureScheduleItems) });

      expect(subject.transferWonEstimate$).toBeObservable(hot('a', { a: new EditEstimateStatus(estimate, featureScheduleItems) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should return ReloadEstimate action with estimate object when the estimate is not successfully transferred', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      spyOn(restEstimateServiceStub, 'transferEstimateToContractManagement').and.returnValue(cold('a', { a: false }));

      const estimateId = 'id112';
      const previousStatus = 'Pending';
      const estimate = <any>{ id: estimateId, status: 'Won' };

      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService,'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const featureScheduleItems = false;
      actions$ = hot('a', { a: new TransferWonEstimate(estimate, previousStatus, featureScheduleItems) });

      const expected = <any>{ id: estimateId, status: previousStatus };

      expect(subject.transferWonEstimate$).toBeObservable(hot('a', { a: new ReloadEstimate(expected) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error on transferring', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      spyOn(restEstimateServiceStub, 'transferEstimateToContractManagement').and.returnValue(cold('#', {}, 'error'));

      const estimateId = 'id112';
      const previousStatus = 'Lost';
      const estimate = <any>{ id: estimateId, status: 'Won' };

      const featureScheduleItems = false;
      actions$ = hot('a', { a: new TransferWonEstimate(estimate, previousStatus, featureScheduleItems) });

      const expected = <any>{ id: estimateId, status: previousStatus, isFinalPricingLoaded: undefined };
      expect(subject.transferWonEstimate$).toBeObservable(hot('a', { a: new EstimateTransferError('error', expected) }));
    });
  });

  describe('errorOnTransferWonEstimate$', () => {
    it('should return ReloadEstimate action with estimate object', () => {
      const estimateId = 'id112';
      const previousStatus = 'Lost';
      const estimate = <any>{ id: estimateId, status: previousStatus};

      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService,'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$ = hot('a', { a: new EstimateTransferError('error', estimate) });

      expect(subject.errorOnTransferWonEstimate$).toBeObservable(hot('a', { a: new ReloadEstimate(estimate) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editEstimateStatus$', () => {
    it('should return EstimateEdited action with estimate object on EditEstimateStatus success', () => {
      const estimate = <any>{ id: 'id112', status: 'Won' };

      const restEstimateServiceStub = TestBed.inject(RestEstimateService);
      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(cold('a', { a: estimate }));

      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService,'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const featureScheduleItems = false;
      actions$ = hot('a', { a: new EditEstimateStatus(estimate, featureScheduleItems) });

      expect(subject.editEstimateStatus$).toBeObservable(hot('a', { a: new EstimateEdited(estimate) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error on editing the estimate', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(cold('#', {}, 'error'));

      const estimate = <any>{ id: 'id112', status: 'Won' };

      const featureScheduleItems = false;
      actions$ = hot('a', { a: new EditEstimateStatus(estimate, featureScheduleItems) });

      expect(subject.editEstimateStatus$).toBeObservable(hot('a', { a: new EditEstimateError('error') }));
    });
  });

  describe('loadFinalPricing', () => {
    it('should return EstimateFinalPricingLoaded action with true when the footerProjectTotal is > 0', () => {
      const data = { footerProjectTotal: 100 };
      const stateServiceStub = TestBed.inject(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new EstimateFinalPricingLoaded( true, estimateId)}));
    });

    it('should return EstimateFinalPricingLoaded action action with false when the footerProjectTotal is 0', () => {
      const data = { footerProjectTotal: 0 };
      const stateServiceStub = TestBed.inject(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new EstimateFinalPricingLoaded( false, estimateId)}));
    });

    it('should emit an error action when there has been error on loading final pricing', () => {
      const stateServiceStub = TestBed.inject(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('#', {}, 'error!'));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new ApiErrorEstimates('error!') }));
    });

    it('should invoke setFinalPricingCheckInProgress when final price loaded', () => {
      const data = { footerProjectTotal: 100 };
      const stateServiceStub = TestBed.inject(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateFacade = TestBed.inject(EstimatesFacade);
      const setFinalPricingCheckInProgressSpy = spyOn(estimateFacade, 'setFinalPricingCheckInProgress');

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new EstimateFinalPricingLoaded( true, estimateId)}));
      expect(setFinalPricingCheckInProgressSpy).toHaveBeenCalled();
    });
  });

  describe('deleteEstimate$', () => {
    it('should emit an error action when there has been error deleting an estimate', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const deleteEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'deleteEstimate').and.returnValue(deleteEstimateResponse);

      actions$ = hot('-a', { a: new EstimateDelete('estimate-id') });

      expect(subject.deleteEstimate$).toBeObservable(hot('-a', { a: new EstimateDeleteError('error') }));
    });
  });

  describe('duplicateEstimate$', () => {
    it('should emit EstimateDuplicated action when estimate is duplicated successfully', () => {

      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const duplicateEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(restEstimateServiceStub, 'duplicateEstimate').and.returnValue(duplicateEstimateResponse);

      actions$ = hot('-a', { a: new DuplicateEstimate(<any>{ id: 'estimate-id' })});

      expect(subject.duplicateEstimate$).toBeObservable(hot('-a', { a: new EstimateDuplicated(<any>{ id: 'estimate-id' }, <any>{ id: 'estimate-id' }) }));
    });

    it('should emit an error action when there has been error duplicating an estimate', () => {
      const restEstimateServiceStub = TestBed.inject(RestEstimateService);

      const duplicateEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'duplicateEstimate').and.returnValue(duplicateEstimateResponse);

      actions$ = hot('-a', { a: new DuplicateEstimate(new DuplicateEstimateViewModel('id1', 'username','en'))});

      expect(subject.duplicateEstimate$).toBeObservable(hot('-a', { a: new DuplicateEstimateError('error') }));
    });
  });
});
