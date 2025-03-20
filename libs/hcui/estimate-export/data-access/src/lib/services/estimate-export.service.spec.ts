import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Workbook } from 'exceljs';
import { StateService } from '../aplication-services/state.service';
import { of } from 'rxjs';
import { Bom } from '../models/bom.model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EstimateExportService } from './estimate-export.service';
import { MockService } from 'ng-mocks';
import { FinalPricingWorksheet } from './excel-worksheets/final-pricing/final-pricing-worksheet';
import { DrawingsWorksheet } from './excel-worksheets/drawings/drawings-worksheet';
import { BomWorksheet } from './excel-worksheets/bom/bom-worksheet';

describe('EstimateExportService', () => {
  let estimateExportStateServiceStub: StateService;
  const finalPricingWorksheet: FinalPricingWorksheet = MockService(FinalPricingWorksheet);
  const drawingsWorksheet: DrawingsWorksheet = MockService(DrawingsWorksheet);
  const bomWorksheet: BomWorksheet = MockService(BomWorksheet);

  beforeEach(() => {
    estimateExportStateServiceStub = MockService(StateService, <any>{
      allActiveDrawings$: of(),
      closeoutState$: of(),
      pricedItems$: of(),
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
        { provide: StateService, useFactory: () => estimateExportStateServiceStub },
        { provide: FinalPricingWorksheet, useFactory: () => finalPricingWorksheet },
        { provide: DrawingsWorksheet, useFactory: () => drawingsWorksheet },
        { provide: BomWorksheet, useFactory: () => bomWorksheet },
        provideTranslocoLocale(),
      ],
    });
  });

  describe('exportEstimate', () => {
    it('Should continue and create the spreadsheet and use the reloaded closeout state when all state is reloaded', () => {
      const stateService = TestBed.inject(StateService);

      const estimate = <any>{ id: '9101112' };
      const allActiveDrawings = <any>{ id: '13141516' };
      const bomList = <any>{ id: '171819' };
      jest.spyOn(stateService, 'loadSubcontractors');
      jest.spyOn(stateService, 'loadEquipment');
      jest.spyOn(stateService, 'loadGeneralExpense');
      jest.spyOn(FinalPricingWorksheet.prototype, 'export');
      jest.spyOn(DrawingsWorksheet.prototype, 'export');
      jest.spyOn(BomWorksheet.prototype, 'export');
      jest.spyOn(Workbook.prototype.xlsx, 'load');

      const estimateExportService = TestBed.inject(EstimateExportService);
      let resource;
      estimateExportService.getExcelTemplate().subscribe((blob) => {
        resource = blob;
        estimateExportService.exportEstimate(resource, estimate, allActiveDrawings, bomList);
        expect(Workbook.prototype.xlsx.load).toHaveBeenCalled();
        expect(FinalPricingWorksheet.prototype.export).toHaveBeenCalled();
        expect(DrawingsWorksheet.prototype.export).toHaveBeenCalled();
        expect(BomWorksheet.prototype.export).toHaveBeenCalled();
        expect(stateService.loadSubcontractors).toHaveBeenCalled();
        expect(stateService.loadEquipment).toHaveBeenCalled();
        expect(stateService.loadGeneralExpense).toHaveBeenCalled();
      });
    });
  });
  describe('getExcelTemplate()', () => {
    it('should get the new Excel template from the assets folder', () => {
      const stateService = TestBed.inject(StateService);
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
      const estimateLineItems: EstimateLineItem[] = [
        <any>{
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          sizeString: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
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
          quantity: 1,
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
          quantity: 1,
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
          quantity: 1,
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
      const result = estimateExportService.getBomListSummary(estimateLineItems);

      expect(result).toEqual(bomList);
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
