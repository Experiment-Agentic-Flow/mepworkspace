import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { ExportEstimateEffects } from './estimate-export.effects';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import * as EstimateExportActions from './estimate-export.actions';
import { EstimateExportService } from '../services/estimate-export.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../aplication-services/state.service';
import { PricedItem, TakeoffSummary } from '@hcworkspace/hcui/summary/data-access';
import { Bom } from '../models/bom.model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockService } from 'ng-mocks';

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
      getBomListSummaryV1() {},
      getBomListSummaryV2() {},
    };

    const stateServiceStub: StateService = MockService(StateService,{
      closeoutState$: of(<any>{}),
      allDrawings$: of(<any>{}),
      getSummaryWithDrawings() {
        return of(<any>{});
      },
      getSummary() {
        return of(<any>{});
      },
      featureImproveFinalPricing$: of(false),
      selectedProject$: of(<any>{name: 'test project'})
    });

    TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule.forRoot(), TranslocoTestingModule],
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
    it('should read estimate template and return GetSummaryInfoV1 action when estimate version is 1', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const resource = <any>{};
      const selectedEstimate = <any>{ version: 1 };
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(of(resource));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: selectedEstimate }),
      });

      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', {
          a: EstimateExportActions.GetSummaryInfoV1({ resource: resource, selectedEstimate: selectedEstimate }),
        })
      );
    });

    it('should read estimate template and return GetSummaryInfoV2 action when estimate version is 2', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const resource = <any>{};
      const selectedEstimate = <any>{ version: 2 };
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(of(resource));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: selectedEstimate }),
      });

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
        a: EstimateExportActions.ExportEstimate({ resource: <any>{ type: 'type'}, selectedEstimate: <any>{name: 'selected estimate'}, bomItems: <any>{} }),
      });

      expect(subject.exportEstimate$).toBeObservable(hot('a', { a: EstimateExportActions.ExportEstimateSuccess() }));
      expect(downloadSpy).toHaveBeenCalledTimes(1);
      expect(downloadSpy).toHaveBeenCalledWith(jasmine.any(Object), 'type', 'test project', 'selected estimate');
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
          bomItems: <any>{},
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
      const bomList = <Bom[]>{};

      const stateService: StateService = TestBed.inject(StateService);
      spyOn(stateService, 'getSummaryWithDrawings').and.returnValue(of(takeoffSummary));

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getBomListSummaryV1').and.returnValue(bomList);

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
            bomItems: bomList,
          }),
        })
      );
    });

    it('should emit an ExportEstimate action after getSummary', () => {
      const resource = <any>{};
      const selectedEstimate = <Estimate>{ id: 'id' };
      const estimateLineItemList = { data: <EstimateLineItem[]>{} };
      const bomList = <Bom[]>{};

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'getSummary').withArgs('id').and.returnValue(of(estimateLineItemList));

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getBomListSummaryV2').and.returnValue(bomList);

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
            bomItems: bomList,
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

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'getSummary').and.returnValue(cold('#', {}, 'error!'));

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
