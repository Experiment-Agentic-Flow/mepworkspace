import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateExport } from './estimate-export.service';

describe('EstimateExportService', () => {
  let httpTestingController: HttpTestingController;
  let estimateExportService: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [EstimateExport]
    });
    httpTestingController = TestBed.inject(HttpTestingController);
    estimateExportService = TestBed.inject(EstimateExport);
  });
  describe('getExcelTemplate() ', () => {
    it('should get the Excel template from the assets folder', () => {
      estimateExportService.getExcelTemplate().subscribe();

      const req = httpTestingController.expectOne('/assets/excel_templates/EstimateExportTemplate.xlsx');
      expect(req.request.method).toEqual('GET');
    });
  });
});
