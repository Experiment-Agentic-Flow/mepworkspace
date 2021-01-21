import { ExportEstimateEffects } from './estimate-export.effects';
import { TestBed } from '@angular/core/testing';

import { Observable, of, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { CloseoutEffects } from './../../../../../closeout/data-access/src/lib/+state/closeout.effects';
import { ToastService } from '@hcworkspace/utils-common';
import { CloseoutService, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import {
  ReadExportEstimateTemplate,
  ExportEstimate,
  ExportEstimateSuccess,
  ExportEstimateError,
  ReadExportEstimateTemplateError
} from './estimate-export.actions';
import {
  FinalPricingPayloadModel
} from './../../../../../closeout/data-access/src/lib/models/finalPricing';
import { EstimateExportService } from '../services/estimate-export.service';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService } from '../aplication-services/state.service';

describe('EstimateExportEffects', () => {
  let actions: Observable<any>;
  let effects: ExportEstimateEffects;
  const toastServiceStub = <any> {
    error(message: string) {}
  }

  beforeEach(() => {
    const fp: FinalPricingPayloadModel = <any>{
      id: 'id-1',
      estimateId: 'est-1'
    }

    const initialState = {
      closeout: {
        labor: null,
        equipment: null,
        generalExpense: null,
        sub: {
          groups: [
            {
              subContractors: [
                { id: 'sub-1' }
              ]
            }
          ]
        },
        finalPricing: fp,
        materialPricing: null,
        laborPricing: null,
        rentalEquipmentPricing: null,
        subContractorPricing: null,
        breakdown: null,
        laborLoaded: false,
        equipmentLoaded: false,
        generalExpenseLoaded: false,
        subLoaded: false,
        finalPricingLoaded: false,
        breakdownLoaded: false,
        rentalEquipmentAdjusted: false,
        generalExpenseAdjusted: false,
        subcontractorAdjusted: false
      },
      estimates: { selectedId: 'est-1' }
    };

    const estimateExportService = {
      getExcelTemplate() {},
      exportEstimate() {},
      downloadEstimateReport() {}
    };

    const stateServiceStub : StateService = {
      get closeoutState$() {
        return of(<any>{});
      },
      get allDrawings$() {
        return of(<any>{});
      }
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), TranslocoLocaleModule.init(), TranslocoTestingModule],
      providers: [
        CloseoutEffects,
        ExportEstimateEffects,
        DataPersistence,
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateExportService, useFactory: () => estimateExportService },
        provideMockStore({ initialState }),
        provideMockActions(() => actions)],
    });

    effects = TestBed.inject(ExportEstimateEffects);
  });

  describe('export estimate', () => {
    it('should read estimate template and return ExportEstimate action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const resource = <any>{};
      const selectedEstimate = <any>{};
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(of(resource));

      actions = hot('a', { a: new ReadExportEstimateTemplate(<any>{}) });

      expect(effects.readExportEstimateTemplate$).toBeObservable(
        hot('a', { a: new ExportEstimate(resource, selectedEstimate) })
      );
    });

    it('should create and download estimate export and return ExportEstimateSuccess action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'exportEstimate').and.returnValue(of(<any>{}));
      const downloadSpy = spyOn(estimateExportService, 'downloadEstimateReport');

      actions = hot('a', { a: new ExportEstimate(<any>{}, <any>{}) });

      expect(effects.exportEstimate$).toBeObservable(hot('a', { a: new ExportEstimateSuccess() }));
      expect(downloadSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit an ExportEstimateError action when there was an error on estimate export', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      const estimate: Estimate = <any>{
        id: 'estimateId'
        }
      spyOn(estimateExportService, 'exportEstimate').and.returnValue(cold('#', {}, 'error!'));


      actions = hot('a', {a: new ExportEstimate(<any>{}, estimate) });

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects)
      expect(subject.exportEstimate$).toBeObservable(
        hot('a', {a: new ExportEstimateError('error!') })
      )
    });

    it('should emit a ReadExportEstimateTemplateError when there was an error on excel template reading', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getExcelTemplate').and.returnValue(cold ('#', {} , 'error!'));

      const estimate: Estimate = <any>{
        id: 'estimateId'
      }
      actions = hot('a', {a: new ReadExportEstimateTemplate(estimate)})

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects)
      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', {a: new ReadExportEstimateTemplateError('error!')})
      );
    })
  });
});
