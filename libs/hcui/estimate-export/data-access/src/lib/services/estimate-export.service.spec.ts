import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, tick } from '@angular/core/testing';
import { Worksheet, Workbook } from 'exceljs';
import { StateService } from '../aplication-services/state.service';
import { of } from 'rxjs';
import { PricedItem } from '@hcworkspace/hcui/summary/data-access';
import { Bom } from '../models/bom.model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EstimateExportService } from './estimate-export.service';
import { OldEstimateExportService } from './old-estimate-export.service';
import { MockService } from 'ng-mocks';
import { FinalPricingWorksheet } from './excel-worksheets/final-pricing/final-pricing-worksheet';
import { DrawingsWorksheet } from './excel-worksheets/drawings/drawings-worksheet';
import { BomWorksheet } from './excel-worksheets/bom/bom-worksheet';


describe('EstimateExportService', () => {
  let estimateExportStateServiceStub: StateService;
  let oldEstimateExportService: OldEstimateExportService;
  const finalPricingWorksheet: FinalPricingWorksheet = MockService(FinalPricingWorksheet);
  const drawingsWorksheet: DrawingsWorksheet = MockService(DrawingsWorksheet);
  const bomWorksheet: BomWorksheet = MockService(BomWorksheet);

  beforeEach(() => {
    estimateExportStateServiceStub = MockService(StateService, <any>{
      allDrawings$: of(),
      closeoutState$: of(),
      pricedItems$: of(),
      featureImproveFinalPricing$: of(false),
      loadedSub$: of(true),
      loadedEquipment$: of(true),
      loadedGeneralExpense$: of(true),
      loadSubcontractors(){},
      loadEquipment(){},
      loadGeneralExpense(){},
    });

    oldEstimateExportService = MockService(OldEstimateExportService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        EstimateExportService,
        { provide: StateService, useFactory: () => estimateExportStateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: OldEstimateExportService, useFactory: () => oldEstimateExportService },
        { provide: FinalPricingWorksheet, useFactory: () => finalPricingWorksheet },
        { provide: DrawingsWorksheet, useFactory: () => drawingsWorksheet },
        { provide: BomWorksheet, useFactory: () => bomWorksheet },
      ],
    });
  });

  describe('exportEstimate', () => {
    it('Should use the old estimate export service if the improveFinalPricing is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureImproveFinalPricing$ = of(false);
      const oldEstimateExportService = TestBed.inject(OldEstimateExportService);
      spyOn(oldEstimateExportService, 'exportEstimate').and.returnValue(of(null));
      const resource = <any>{ id: '1234' };
      const closeoutState = <any>{ id: '5678' };
      const estimate = <any>{ id: '9101112' };
      const allDrawings = <any>{ id: '13141516' };
      const bomList = <any>{ id: '171819' };

      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.exportEstimate(resource, closeoutState, estimate, allDrawings, bomList);

      expect(oldEstimateExportService.exportEstimate).toHaveBeenCalledWith(
        resource,
        closeoutState,
        estimate,
        allDrawings,
        bomList
      );
    });

    it('Should continue and create the spreadsheet if improveFinalPricing is true and use the reloaded closeout state when all state is reloaded', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureImproveFinalPricing$ = of(true);
      const oldEstimateExportService = TestBed.inject(OldEstimateExportService);
      spyOn(oldEstimateExportService, 'exportEstimate').and.returnValue(of(null));

      const closeoutState = <any>{ id: '5678' };
      const estimate = <any>{ id: '9101112' };
      const allDrawings = <any>{ id: '13141516' };
      const bomList = <any>{ id: '171819' };
      spyOn(stateService, "loadSubcontractors");
      spyOn(stateService, "loadEquipment");
      spyOn(stateService, "loadGeneralExpense");
      spyOn(FinalPricingWorksheet.prototype, 'export');
      spyOn(DrawingsWorksheet.prototype, 'export');
      spyOn(BomWorksheet.prototype, 'export');
      spyOn(Workbook.prototype.xlsx, 'load');

      const estimateExportService = TestBed.inject(EstimateExportService);
      let resource;
      estimateExportService.getExcelTemplate().subscribe((blob) => {
        resource = blob;
        estimateExportService.exportEstimate(resource, closeoutState, estimate, allDrawings, bomList);
        expect(oldEstimateExportService.exportEstimate).not.toHaveBeenCalled();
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
    it('should get the old Excel template from the assets folder if improveFinalPricing is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureImproveFinalPricing$ = of(false);
      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.getExcelTemplate().subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('/assets/excel_templates/EstimateExportTemplate.xlsx');
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual('/assets/excel_templates/EstimateExportTemplate.xlsx');
    });

    it('should get the new Excel template from the assets folder if improveFinalPricing is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureImproveFinalPricing$ = of(true);
      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.getExcelTemplate().subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('/assets/excel_templates/EstimateExportTemplateNew.xlsx');
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual('/assets/excel_templates/EstimateExportTemplateNew.xlsx');
    });
  });

  describe('getBomListSummaryV1()', () => {
    it('should get bom list for summary V1', () => {
      const pricedItems: PricedItem[] = [
        <any>{
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogueNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          vendor: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 0,
          discountMultiplier: 1,
          netPrice: 0,
          pricePerUnit: '0',
          laborHours: 1,
          laborFactor: 1,
        },
        {
          itemType: 'test',
          catalogueNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          vendor: 'test',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'test',
          laborHours: 1,
          laborFactor: 1,
        },
      ];

      const bomList: Bom[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 0,
          discountMultiplier: null,
          netPrice: 0,
          priceQuantity: 0,
          laborQuantity: 0,
          labor: 1,
          totalLabor: 1,
          totalPrice: 0,
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          supplier: 'test',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          priceQuantity: NaN,
          laborQuantity: NaN,
          labor: 1,
          totalLabor: 1,
          totalPrice: 1,
        },
      ];

      const estimateExportService = TestBed.inject(EstimateExportService);
      const result = estimateExportService.getBomListSummaryV1(pricedItems);

      expect(result).toEqual(bomList);
    });
  });

  describe('getBomListSummaryV2()', () => {
    it('should get bom list for summary V2', () => {
      const estimateLineItems: EstimateLineItem[] = [
        <any>{
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          sizeString: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          unitPrice: 0,
          discountMultiplier: 1,
          netPrice: 0,
          priceLaborUnitDisplayValue: 'testTestTesttestTestTesttestTestTest',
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
          discountMultiplier: 1,
          netPrice: 1,
          priceLaborUnitDisplayValue: 'test',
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
      const result = estimateExportService.getBomListSummaryV2(estimateLineItems);

      expect(result).toEqual(bomList);
    });
  });

  describe('downloadEstimateReport', () => {
    it('should use translated filename if NOT improveFinalPricing FF', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);

      spyOn(estimateExportService.fileSaver, 'saveAs');
      const buffer = new ArrayBuffer(0);
      const expectedBlob = new Blob([buffer], { type: 'type' });

      const result = estimateExportService.downloadEstimateReport(buffer, 'type', 'project name', 'estimate name');

      expect (estimateExportService.fileSaver.saveAs).toHaveBeenCalledOnceWith(expectedBlob, 'en.estimateExport.finalPricing.estimateExport');
    });

    it('should combine projectName and estimateName and strip bad characters before saving if improveFinalPricing FF', () => {
      const stateService = TestBed.inject(StateService);
      stateService.featureImproveFinalPricing$ = of(true);
      
      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService.fileSaver, 'saveAs');
      const buffer = new ArrayBuffer(0);
      const expectedBlob = new Blob([buffer], { type: 'type' });

      const result = estimateExportService.downloadEstimateReport(buffer, 'type', 'project name', 'estimate name');

      expect (estimateExportService.fileSaver.saveAs).toHaveBeenCalledOnceWith(expectedBlob, 'project name - estimate name');
    });
  })
});
