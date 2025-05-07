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
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { MockService } from 'ng-mocks';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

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
      getBomListSummary() {},
    };

    const stateServiceStub: StateService = MockService(StateService, {
      getSummary() {
        return of(<any>{});
      }
    });

    const drawingsApiStub = MockService(DrawingsApi, {
      allActiveDrawings$: of(<any>[])
    });

    const projectsApiStub = MockService(ProjectsApi, {
      selectedProject$: of(<any>{ name: 'test project' })
    });

    TestBed.configureTestingModule({
      imports: [TranslocoLocaleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        ExportEstimateEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateExportService, useFactory: () => estimateExportService },
        { provide: DrawingsApi, useFactory: () => drawingsApiStub },
        { provide: ProjectsApi, useFactory: () => projectsApiStub },
        provideMockActions(() => actions$),
      ],
    });
  });

    it('should read estimate template and return GetSummaryInfo action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const resource = <any>{};
      const selectedEstimate = <any>{ version: 2 };
      jest.spyOn(estimateExportService, 'getExcelTemplate').mockReturnValue(of(resource));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: selectedEstimate }),
      });

      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', {
          a: EstimateExportActions.GetSummaryInfo({ resource: resource, selectedEstimate: selectedEstimate }),
        })
      );
    });

    it('should create and download estimate export and return ExportEstimateSuccess action', () => {
      const estimateExportService: EstimateExportService = TestBed.inject(EstimateExportService);
      const drawingsApi: DrawingsApi = TestBed.inject(DrawingsApi);
      const projectsApi: ProjectsApi = TestBed.inject(ProjectsApi);
      
      jest.spyOn(estimateExportService, 'exportEstimate').mockReturnValue(of(<any>{}));
      const downloadSpy = jest.spyOn(estimateExportService, 'downloadEstimateReport');

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);

      actions$ = hot('a', {
        a: EstimateExportActions.ExportEstimate({ resource: <any>{ type: 'type'}, selectedEstimate: <any>{name: 'selected estimate'}, bomItems: <any>{} }),
      });

      expect(subject.exportEstimate$).toBeObservable(hot('a', { a: EstimateExportActions.ExportEstimateSuccess() }));
      expect(downloadSpy).toHaveBeenCalledTimes(1);
      expect(downloadSpy).toHaveBeenCalledWith(expect.any(Object), 'type', 'test project', 'selected estimate');
    });

    it('should emit an ExportEstimateError action when there was an error on estimate export', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      const drawingsApi: DrawingsApi = TestBed.inject(DrawingsApi);
      const projectsApi: ProjectsApi = TestBed.inject(ProjectsApi);
      const estimate: Estimate = <any>{
        id: 'estimateId',
      };
      jest.spyOn(estimateExportService, 'exportEstimate').mockReturnValue(cold('#', {}, 'error!'));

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
      jest.spyOn(estimateExportService, 'getExcelTemplate').mockReturnValue(cold('#', {}, 'error!'));

      const estimate: Estimate = <any>{
        id: 'estimateId',
      };
      actions$ = hot('a', { a: EstimateExportActions.ReadExportEstimateTemplate({ selectedEstimate: estimate }) });

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);
      expect(subject.readExportEstimateTemplate$).toBeObservable(
        hot('a', { a: EstimateExportActions.ReadExportEstimateTemplateError({ error: 'error!' }) })
      );
    });

    it('should emit an ExportEstimateError action when there was an error on getSummaryWithDrawings', () => {
      const resource = <any>{};
      const selectedEstimate = <Estimate>{ id: 'id' };

      const stateService: StateService = TestBed.inject(StateService);
      jest.spyOn(stateService, 'getSummary').mockReturnValue(cold('#', {}, 'error!'));

      const subject: ExportEstimateEffects = TestBed.inject(ExportEstimateEffects);
      actions$ = hot('a', {
        a: EstimateExportActions.GetSummaryInfo({
          resource: resource,
          selectedEstimate: selectedEstimate,
        }),
      });

      expect(subject.getSummaryInfo$).toBeObservable(
        hot('a', { a: EstimateExportActions.ExportEstimateError({ error: 'error!' }) })
      );
    });
});
