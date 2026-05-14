import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HcuiCloseoutApi } from '@hcworkspace/hcui/closeout/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { Workbook } from 'exceljs';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { Bom } from '../models/bom.model';
import { EstimateExportService } from './estimate-export.service';
import { BomWorksheet } from './excel-worksheets/bom/bom-worksheet';
import { DrawingsWorksheet } from './excel-worksheets/drawings/drawings-worksheet';
import { FinalPricingWorksheet } from './excel-worksheets/final-pricing/final-pricing-worksheet';

describe('EstimateExportService', () => {
  let closeoutApiStub: HcuiCloseoutApi;
  const finalPricingWorksheet: FinalPricingWorksheet = MockService(FinalPricingWorksheet);
  const drawingsWorksheet: DrawingsWorksheet = MockService(DrawingsWorksheet);
  const bomWorksheet: BomWorksheet = MockService(BomWorksheet);

  beforeEach(() => {
    closeoutApiStub = MockService(HcuiCloseoutApi, <any>{
      closeoutState$: of({}),
      loadedSub$: of(true),
      loadedEquipment$: of(true),
      loadedGeneralExpense$: of(true),
      loadSubcontractors() {},
      loadEquipment() {},
      loadGeneralExpense() {},
    });

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        EstimateExportService,
        { provide: HcuiCloseoutApi, useFactory: () => closeoutApiStub },
        { provide: FinalPricingWorksheet, useFactory: () => finalPricingWorksheet },
        { provide: DrawingsWorksheet, useFactory: () => drawingsWorksheet },
        { provide: BomWorksheet, useFactory: () => bomWorksheet },
        provideTranslocoLocale(),
      ],
    });
  });

  describe('exportEstimate', () => {
    it('Should continue and create the spreadsheet and use the reloaded closeout state when all state is reloaded', (done) => {
      const closeoutApi = TestBed.inject(HcuiCloseoutApi);
      const mockArrayBuffer = new ArrayBuffer(8);
      const mockBlob = new Blob(['mock data'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      mockBlob.arrayBuffer = jest.fn().mockResolvedValue(mockArrayBuffer);
      jest.spyOn(Workbook.prototype.xlsx, 'load').mockResolvedValue(undefined as any);
      jest.spyOn(Workbook.prototype.xlsx, 'writeBuffer').mockResolvedValue(new ArrayBuffer(1));

      const estimate = <any>{ id: '9101112' };
      const allActiveDrawings = <any>{ id: '13141516' };
      const bomList = <any>{ id: '171819' };
      const quotes = <any>{ id: '202122' };
      jest.spyOn(closeoutApi, 'loadSubcontractors');
      jest.spyOn(closeoutApi, 'loadEquipment');
      jest.spyOn(closeoutApi, 'loadGeneralExpense');
      jest.spyOn(FinalPricingWorksheet.prototype, 'export').mockImplementation(() => {});
      jest.spyOn(DrawingsWorksheet.prototype, 'export').mockImplementation(() => {});
      jest.spyOn(BomWorksheet.prototype, 'export').mockImplementation(() => {});
      jest.spyOn(Workbook.prototype.xlsx, 'load').mockImplementation(() => {});

      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.exportEstimate(mockBlob, estimate, allActiveDrawings, bomList, quotes).subscribe(() => {
        expect(closeoutApi.loadSubcontractors).toHaveBeenCalledWith(estimate.id);
        expect(closeoutApi.loadEquipment).toHaveBeenCalledWith(estimate.id);
        expect(closeoutApi.loadGeneralExpense).toHaveBeenCalledWith(estimate.id);

        expect(Workbook.prototype.xlsx.load).toHaveBeenCalled();
        expect(FinalPricingWorksheet.prototype.export).toHaveBeenCalled();
        expect(DrawingsWorksheet.prototype.export).toHaveBeenCalled();
        expect(BomWorksheet.prototype.export).toHaveBeenCalled();
        done();
      });
    });
  });
  describe('getExcelTemplate()', () => {
    it('should get the new Excel template from the assets folder', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.getExcelTemplate().subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('/assets/excel_templates/EstimateExportTemplateNew.xlsx');
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual('/assets/excel_templates/EstimateExportTemplateNew.xlsx');
    });
  });

  describe('getBomListSummary()', () => {
    it('should get bom list for summary', () => {
      const lineItemSummary: any[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          sizeString: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          quantityCount: 1,
          quantityLength: 2,
          unitPrice: 0,
          componentProperties: { installationType: 'None', material: 'material1', color: 'color1', finish: 'finish1' },
          discountMultiplier: 1,
          netPrice: 0,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          priceTotal: 0,
          laborTotal: 1,
          supplier: 'testTestTesttestTestTesttestTestTest',
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          sizeString: 'test',
          manufacturer: 'test',
          quantityCount: 3,
          quantityLength: 4,
          unitPrice: 1,
          componentProperties: { installationType: 'None2', material: 'material2', color: 'color2', finish: 'finish2' },
          discountMultiplier: 1,
          netPrice: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          priceTotal: 1,
          laborTotal: 1,
        },
      ];

      const bomList: Bom[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          installType: 'None',
          material: 'material1',
          color: 'color1',
          finish: 'finish1',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantityCount: 1,
          quantityLength: 2,
          price: 0,
          discountMultiplier: null,
          netPrice: 0,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalLabor: 1,
          totalPrice: 0,
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          installType: 'None2',
          material: 'material2',
          color: 'color2',
          finish: 'finish2',
          manufacturer: 'test',
          supplier: undefined,
          quantityCount: 3,
          quantityLength: 4,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalLabor: 1,
          totalPrice: 1,
        },
      ];

      const estimateExportService = TestBed.inject(EstimateExportService);
      const result = estimateExportService.getBomListSummary(lineItemSummary);

      expect(result).toEqual(bomList);
    });
  });

    it('should handle componentProperties being undefined', () => {
      const lineItemSummary: any[] = [
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          sizeString: 'test',
          manufacturer: 'test',
          quantityCount: 1,
          quantityLength: 2,
          unitPrice: 1,
          componentProperties: undefined,
          discountMultiplier: 1,
          netPrice: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          priceTotal: 1,
          laborTotal: 1,
          supplier: 'test',
        },
      ];

      const estimateExportService = TestBed.inject(EstimateExportService);
      const result = estimateExportService.getBomListSummary(lineItemSummary);

      expect(result[0].installType).toBeUndefined();
      expect(result[0].material).toBeUndefined();
      expect(result[0].color).toBeUndefined();
      expect(result[0].finish).toBeUndefined();
    });
  });

  describe('downloadEstimateReport', () => {
    it('should combine projectName and estimateName and strip bad characters before saving', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.fileSaver.saveAs = jest.fn(() => 'saveAs');
      const buffer = new ArrayBuffer(0);
      const expectedBlob = new Blob([buffer], { type: 'type' });

      estimateExportService.downloadEstimateReport(buffer, 'type', 'project name', 'estimate name');

      expect(estimateExportService.fileSaver.saveAs).toHaveBeenCalledTimes(1);
      expect(estimateExportService.fileSaver.saveAs).toHaveBeenCalledWith(expectedBlob, 'project name - estimate name');
    });
  });
});
