import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';

import { cold, hot } from '@nrwl/angular/testing';

import { ExportEstimateEffects } from './estimate-export.effects';
import { ToastService } from '@hcworkspace/utils-common';
import * as EstimateExportActions from './estimate-export.actions';
import { EstimateExportService } from '../services/estimate-export.service';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../aplication-services/state.service';
import { PricedItem, TakeoffSummary } from '@hcworkspace/hcui/summary/data-access';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

describe('ExportEstimateEffects', () => {
  let actions$: Observable<any>;
  const toastServiceStub = <any>{
    error() {},
  };

  beforeEach(() => {
    const estimateExportService = {
      getExcelTemplate() {},
      exportEstimate() {},
      downloadEstimateReport() {},
      getSummary() {}
    };

    const stateServiceStub: StateService = {
      closeoutState$ : of(<any>{}),
      allDrawings$: of(<any>{}),
      getSummaryWithDrawings() {
        return of(<any>{});
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule.init(), TranslocoTestingModule],
      providers: [
        ExportEstimateEffects,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateExportService, useFactory: () => estimateExportService },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('export estimate', () => {
    it('should read estimate template and return GetSummaryInfoV1 action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const resource = <any>{};
      const selectedEstimate = <any>{ version: 1 };
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(of(resource));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', { a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: selectedEstimate }) });

      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', {
          a: EstimateExportActions.GetSummaryInfoV1({ resource: resource, selectedEstimate: selectedEstimate }),
        })
      );
    });

    it('should read estimate template and return GetSummaryInfoV2 action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const resource = <any>{};
      const selectedEstimate = <any>{ version: 2 };
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(of(resource));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', { a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: selectedEstimate }) });

      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', {
          a: EstimateExportActions.GetSummaryInfoV2({ resource: resource, selectedEstimate: selectedEstimate }),
        })
      );
    });

    it('should create and download estimate export and return ExportEstimateSuccess action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'exportEstimate').and.returnValue(of(<any>{}));
      const downloadSpy = spyOn(estimateExportService, 'downloadEstimateReport');

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.ExportEstimate({ resource: <any>{}, selectedEstimate: <any>{}, pricedItems: <any>{} }),
      });

      expect(subject.exportEstimate$).toBeObservable(hot('a', { a: EstimateExportActions.ExportEstimateSuccess() }));
      expect(downloadSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an ExportEstimateError action when there was an error on estimate export', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      const estimate: Estimate = <any>{
        id: 'estimateId',
      };
      spyOn(estimateExportService, 'exportEstimate').and.returnValue(cold('#', {}, 'error!'));

      actions$ = hot('a', {
        a: EstimateExportActions.ExportEstimate({
          resource: <any>{},
          selectedEstimate: estimate,
          pricedItems: <any>{},
        }),
      });

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);
      expect(subject.exportEstimate$).toBeObservable(
        hot('a', { a: EstimateExportActions.ExportEstimateError({ error: 'error!' }) })
      );
    });

    it('should emit a ReadExportEstimateTemplateError when there was an error on excel template reading', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(cold('#', {}, 'error!'));

      const estimate: Estimate = <any>{
        id: 'estimateId',
      };
      actions$ = hot('a', { a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: estimate }) });

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);
      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', { a: EstimateExportActions.ReadExportEstimateTemplateError({ error: 'error!' }) })
      );
    });

    it('should emit an ExportEstimate action after getSummaryWithDrawings', () => {
      const resource = <any>{};
      const selectedEstimate = <Estimate>{ id: 'id' };
      const takeoffSummary = <TakeoffSummary>{ pricedItems: <PricedItem[]>{} };

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'getSummaryWithDrawings').and.returnValue(of(takeoffSummary));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.GetSummaryInfoV1({
          resource: resource,
          selectedEstimate: selectedEstimate,
        }),
      });

      expect(subject.getSummaryInfoV1$).toBeObservable(
        hot('a', {
          a: EstimateExportActions.ExportEstimate({
            resource: resource,
            selectedEstimate: selectedEstimate,
            pricedItems: takeoffSummary.pricedItems,
          }),
        })
      );
    });

    it('should emit an ExportEstimate action after getSummary', () => {
      const resource = <any>{};
      const selectedEstimate = <Estimate>{ id: 'id' };
      const estimateLineItemList = { data: <EstimateLineItem[]>{} };

      const estimateExportService = TestBed.inject(EstimateExportService);

      spyOn(estimateExportService, 'getSummary').and.returnValue(of(estimateLineItemList));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.GetSummaryInfoV2({
          resource: resource,
          selectedEstimate: selectedEstimate,
        }),
      });

      expect(subject.getSummaryInfoV2$).toBeObservable(
        hot('a', {
          a: EstimateExportActions.ExportEstimate({
            resource: resource,
            selectedEstimate: selectedEstimate,
            estimateLineItems: estimateLineItemList.data,
          }),
        })
      );
    });

    it('should emit an ExportEstimateError action when there was an error on getSummaryWithDrawings', () => {
      const resource = <any>{};
      const selectedEstimate = <Estimate>{ id: 'id' };

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'getSummaryWithDrawings').and.returnValue(cold('#', {}, 'error!'));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);
      actions$ = hot('a', {
        a: EstimateExportActions.GetSummaryInfoV1({
          resource: resource,
          selectedEstimate: selectedEstimate,
        }),
      });

      expect(subject.getSummaryInfoV1$).toBeObservable(
        hot('a', { a: EstimateExportActions.ExportEstimateError({ error: 'error!' }) })
      );
    });

    it('should emit an ExportEstimateError action when there was an error on getSummary', () => {
      const resource = <any>{};
      const selectedEstimate = <Estimate>{ id: 'id' };

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getSummary').and.returnValue(cold('#', {}, 'error!'));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);
      actions$ = hot('a', {
        a: EstimateExportActions.GetSummaryInfoV2({
          resource: resource,
          selectedEstimate: selectedEstimate,
        }),
      });

      expect(subject.getSummaryInfoV2$).toBeObservable(
        hot('a', { a: EstimateExportActions.ExportEstimateError({ error: 'error!' }) })
      );
    });
  });
});
