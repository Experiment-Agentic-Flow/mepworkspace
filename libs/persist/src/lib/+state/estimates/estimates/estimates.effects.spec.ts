import { RestEstimateService } from './../estimatesservices/rest-estimate.service';
import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { EstimatesEffects } from './estimates.effects';
import { LoadEstimates, EstimatesLoaded, EstimateCreated, CreateEstimate, EditEstimate, EstimateEdited, EstimatesLoadError, EstimateCreateError, LoadEstimate, LoadEstimateError, LoadEstimateSuccess, EstimateLaborUpdated, FetchThumbNails, ThumbNailsLoaded, LoadUniqueLuckinsTakeoffItems, UniqueLuckinsTakeoffItemsLoaded, ApiErrorEstimates, AddNewLuckinsTakeoffItem, NewLuckinsTakeoffItemAdded, TransferWonEstimate, ReloadEstimate, EstimateTransferError, EditEstimateStatus, EditEstimateError, LoadEstimateFinalPricing, EstimateFinalPricingLoaded } from './estimates.actions';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { Estimate, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';
import { ToastService } from '@hcworkspace/utils-common';
import { provideMockStore } from '@ngrx/store/testing';
import { StateService } from '../../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';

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
      getUniqueTakeoffForUkEstimate() { },
      transferEstimateToContractManagement() {}
    };

    const stateServiceStub: StateService = <any>{
      getFinalPricing: () => {},
      createLuckinsCustomer: () => {},
      createContractManagementDb: () => {}
    }

    const toastServiceStub = <any>{
      success() { },
      error() { }
    }

    const initialState = {
      estimates: {
        estimateList: [<any>{ id: 'id112', status: 'Pending' }],
        uniqueLuckinsTakeoffItems: [
          { fittingEntryId: '222', unitPrice: 1, unitLabor: 1 },
          { fittingEntryId: '236', unitPrice: 1, unitLabor: 1 }
        ]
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
        { provide: PersistConfigService, useValue: {} },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        EstimatesEffects,
        DataPersistence,
        provideMockActions(() => actions$),
        provideMockStore({ initialState })
      ]
    });

    subject = TestBed.get(EstimatesEffects);
  });

  describe('loadEstimates$', () => {
    it('should emit an error action when there has been error retrieving estimates', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'getEstimates').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new LoadEstimates() });
      expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
    });

    it('should emit a EstimatesLoaded action after success retrieving estimates', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      const data = [{ id: 'estimate-1' }, { id: 'estimate-2' }];
      const createdEstimateResponse = cold('a', { a: data });

      spyOn(restEstimateServiceStub, 'getEstimates').and.returnValue( createdEstimateResponse );

      actions$ = hot('-a', { a: new LoadEstimates() });

      expect(subject.loadEstimates$).toBeObservable(hot('-a', { a: new EstimatesLoaded(<any>data) }));
    });
  });

  describe('load thumbmails$', () => {
    it('should emit an error action when there has been an error retrieving thumbnails', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'getThumbNails').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new FetchThumbNails(['a', 'b']) });
      expect(subject.loadThumbNails$).toBeObservable(hot('-a', { a: new EstimatesLoadError('error') }));
    });

    it('should emit a thumbnails loaded action after success retieving thumbnails', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      const data = [{ id: 'estimate-id' }];

      const createdEstimateResponse = cold('a', { a: <any>data });
      spyOn(restEstimateServiceStub, 'getThumbNails').and.returnValue(createdEstimateResponse);

      actions$ = hot('-a', { a: new FetchThumbNails(['a', 'b']) });
      expect(subject.loadThumbNails$).toBeObservable(hot('-a', { a: new ThumbNailsLoaded( <any>data ) }));
    })
  });

  describe('createEstimate$', () => {
    it('should emit actions for estimate created, with the payload of the created estimate', () => {

      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      const createdEstimateResponse = cold('a', { a: <any>{ id: 'estimate-id' } });
      spyOn(restEstimateServiceStub, 'createEstimate').and.callFake((estimate) => {
        if (estimate.id === 'estimate-id') return createdEstimateResponse;
      });

      actions$ = hot('-a', { a: new CreateEstimate(<any>{ id: 'estimate-id' }) });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreated(<any>{ id: 'estimate-id' }) }));
    });

    it('should emit an error action when there has been error creating an estimate', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      const createEstimateResponse = cold('#', null, 'error');
      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(createEstimateResponse);

      actions$ = hot('-a', { a: new CreateEstimate(<any>{ id: 'estimate-id' }) });

      expect(subject.createEstimate$).toBeObservable(hot('-a', { a: new EstimateCreateError('error') }));
    });
  });


  describe('editEstimate$', () => {
    it('should emit a success action after a successful update of an estimate ', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      const toastService = TestBed.get(ToastService);
      const toastSpy = spyOn(toastService,'success');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(cold('-b|', { b: <any>{ id: 'estimate-id' } }));

      actions$ = hot('-a', { a: new EditEstimate(<any>{ id: 'estimate-id' }) });
      expect(subject.editEstimate$).toBeObservable(hot('--(ab)', { a: new EstimateEdited(<any>{ id: 'estimate-id' }), b: new EstimateLaborUpdated() })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  // UT FIX TODO
  // it('should emit an error action when there has been error updating an estimate', () => {
  //   const restEstimateServiceStub = TestBed.get(RestEstimateService);

  //   const createEstimateResponse = cold('#', null, 'error');
  //   spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(createEstimateResponse);

  //   actions$ = hot('-a', { a: new EditEstimate(<any>{ id: 'estimate-id'}, 'estimate-id') });

  //   expect(subject.editEstimate$).toBeObservable(hot('-a', { a: new EstimateEditedError('error') }));
  // });
  // });

  // deactivated. I'm seeing build errors in bamboo related to this test
  describe('loadEstimate$', () => {
    xit('should emit an error action when there has been error retrieving estimate', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      restEstimateServiceStub.getEstimate = () => cold('#', null, 'error');

      actions$ = hot('-a', { a: new LoadEstimate('estimate-id') });
      expect(subject.loadEstimate$).toBeObservable(hot('-a', { a: new LoadEstimateError('error') }));
    });

    it('should emit a LoadEstimateSuccess action with the payload of the retrieved estimate that includes the drawing thumbnail Uri', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      restEstimateServiceStub.getEstimate = () => cold('-a|', { a: { id: 'estimate-1' } });

      restEstimateServiceStub.getFirstDrawingForEstimate = () => cold('-a|', { a: { thumbnailPath: 'thumb-url' } });

      actions$ = hot('-a', { a: new LoadEstimate('estimate-id-1') });
      expect(subject.loadEstimate$).toBeObservable(
        hot('--a', { a: new LoadEstimateSuccess(<any>{ id: 'estimate-1', firstDrawingThumbUri: 'thumb-url', firstDrawingRotation: undefined }) })
      )

    });
  });

  describe('getTakeoffList$', () => {
    it('should return a TakeoffListLoaded action with the payload that include a takeoff list', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      const uniqueLuckinsTakeoffItems = [{ fittingEntryId: '123', unitPrice: 1, unitLabor: 1 },
                        { fittingEntryId: '345', unitPrice: 2, unitLabor: 0} ];

      const takeoffListResponse = cold('a', { a: uniqueLuckinsTakeoffItems });
      spyOn(restEstimateServiceStub, 'getUniqueTakeoffForUkEstimate').and.returnValue(takeoffListResponse);

      actions$ = hot('-a', { a: new LoadUniqueLuckinsTakeoffItems('estimate-id') });
      expect(subject.getUniqueLuckinsTakeoffItems$).toBeObservable(hot('-a', { a: new UniqueLuckinsTakeoffItemsLoaded(uniqueLuckinsTakeoffItems) }));
    });

    it('should emit an ApiErrorEstimates when an error occurs', () => {
      actions$ = hot('a', { a: new LoadUniqueLuckinsTakeoffItems(<any>{}) });

      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      spyOn(restEstimateServiceStub, 'getUniqueTakeoffForUkEstimate').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.getUniqueLuckinsTakeoffItems$).toBeObservable(hot('a', { a: new ApiErrorEstimates('error!') }));
    });
  });

  describe('addNewTakeoffItem$', () => {
    it('should return a NewTakeoffItemAdded action with the payload that include a takeoff item', () => {
      const takeoffLuckinsItem: UniqueTakeoffs = { fittingEntryId: '1235', unitPrice: 1, unitLabor: 1 };

      actions$ = hot('-a', { a: new AddNewLuckinsTakeoffItem(takeoffLuckinsItem) });

      expect(subject.addNewTakeoffItem$).toBeObservable(hot('-a', { a: new NewLuckinsTakeoffItemAdded(takeoffLuckinsItem) }));
    });
  });

  describe('transferWonEstimate$', () => {
    it('should return EditEstimate action with estimate object and Won status when the estimate is successfully transferred', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      spyOn(restEstimateServiceStub, 'transferEstimateToContractManagement').and.returnValue(cold('a', { a: true }));

      const toastService = TestBed.get(ToastService);
      const toastSpy = spyOn(toastService,'success');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const estimate = <any>{ id: 'id112', status: 'Won' };
      actions$ = hot('a', { a: new TransferWonEstimate(estimate, 'Lost') });

      expect(subject.transferWonEstimate$).toBeObservable(hot('a', { a: new EditEstimateStatus(estimate) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should return ReloadEstimate action with estimate object when the estimate is not successfully transferred', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      spyOn(restEstimateServiceStub, 'transferEstimateToContractManagement').and.returnValue(cold('a', { a: false }));

      const estimateId = 'id112';
      const previousStatus = 'Pending';
      const estimate = <any>{ id: estimateId, status: 'Won' };

      const toastService = TestBed.get(ToastService);
      const toastSpy = spyOn(toastService,'error');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$ = hot('a', { a: new TransferWonEstimate(estimate, previousStatus) });

      const expected = <any>{ id: estimateId, status: previousStatus };

      expect(subject.transferWonEstimate$).toBeObservable(hot('a', { a: new ReloadEstimate(expected) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error on transferring', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      spyOn(restEstimateServiceStub, 'transferEstimateToContractManagement').and.returnValue(cold('#', {}, 'error'));

      const estimateId = 'id112';
      const previousStatus = 'Lost';
      const estimate = <any>{ id: estimateId, status: 'Won' };

      actions$ = hot('a', { a: new TransferWonEstimate(estimate, previousStatus) });

      const expected = <any>{ id: estimateId, status: previousStatus, isFinalPricingLoaded: undefined };
      expect(subject.transferWonEstimate$).toBeObservable(hot('a', { a: new EstimateTransferError('error', expected) }));
    });
  });

  describe('errorOnTransferWonEstimate$', () => {
    it('should return ReloadEstimate action with estimate object', () => {
      const estimateId = 'id112';
      const previousStatus = 'Lost';
      const estimate = <any>{ id: estimateId, status: previousStatus};

      const toastService = TestBed.get(ToastService);
      const toastSpy = spyOn(toastService,'error');

      const translocoService = TestBed.get(TranslocoService);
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

      const restEstimateServiceStub = TestBed.get(RestEstimateService);
      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(cold('a', { a: estimate }));

      const toastService = TestBed.get(ToastService);
      const toastSpy = spyOn(toastService,'success');

      const translocoService = TestBed.get(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      actions$ = hot('a', { a: new EditEstimateStatus(estimate) });

      expect(subject.editEstimateStatus$).toBeObservable(hot('a', { a: new EstimateEdited(estimate) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an error action when there has been error on editing the estimate', () => {
      const restEstimateServiceStub = TestBed.get(RestEstimateService);

      spyOn(restEstimateServiceStub, 'createEstimate').and.returnValue(cold('#', {}, 'error'));

      const estimate = <any>{ id: 'id112', status: 'Won' };

      actions$ = hot('a', { a: new EditEstimateStatus(estimate) });

      expect(subject.editEstimateStatus$).toBeObservable(hot('a', { a: new EditEstimateError('error') }));
    });
  });

  describe('loadFinalPricing', () => {
    it('should return EstimateFinalPricingLoaded action with true when the footerProjectTotal is > 0', () => {
      const data = { footerProjectTotal: 100 };
      const stateServiceStub = TestBed.get(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new EstimateFinalPricingLoaded( true, estimateId)}));
    });

    it('should return EstimateFinalPricingLoaded action action with false when the footerProjectTotal is 0', () => {
      const data = { footerProjectTotal: 0 };
      const stateServiceStub = TestBed.get(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new EstimateFinalPricingLoaded( false, estimateId)}));
    });

    it('should emit an error action when there has been error on loading final pricing', () => {
      const stateServiceStub = TestBed.get(StateService);
      spyOn(stateServiceStub, 'getFinalPricing').and.returnValue(cold('#', {}, 'error!'));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      expect(subject.loadEstimateFinalPricing$).toBeObservable(hot('a', { a: new ApiErrorEstimates('error!') }));
    });
  });
});
