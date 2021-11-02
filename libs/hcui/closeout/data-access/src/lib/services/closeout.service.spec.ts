import { TestBed } from '@angular/core/testing';
import { CloseoutService } from './closeout.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CloseoutConfig } from '../config/closeoutConfig';

describe('CloseoutService', () => {
  let httpTestingController: HttpTestingController;
  let closeoutService: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule
      ],
      providers: [
        CloseoutService,
        { provide: CloseoutConfig, useValue: {} }
      ]
    })

    httpTestingController = TestBed.inject(HttpTestingController);
    closeoutService = TestBed.inject(CloseoutService);
  });

  it('should be created', () => {
    const service: CloseoutService = TestBed.inject(CloseoutService);
    expect(service).toBeTruthy();
  });

  describe('duplicateCloseoutData()', () => {
    it('should duplicate closeout data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.duplicateCloseoutData('orig', 'new').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/estimate/copycloseout/orig/new");
      expect(req.request.method).toEqual('GET');
    });
  });

  // LABOUR
  describe('getLabor()', () => {
    it('should get labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getLabor('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/labor/est1");
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getTotalLabor()', () => {
    it('should get total labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getTotalLabor('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/est1");
      expect(req.request.method).toEqual('GET');
    });

    it('should error on total labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getTotalLabor('est1').subscribe((success) => { }, (error) => { });

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/est1").error(new ErrorEvent('network error'))
      expect(req).toBeFalsy();
    });
  });

  describe('getTotalLaborUsingLineItemData()', () => {
    it('should get total labor using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getTotalLaborUsingLineItemData('est1', {}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/labor/completelabor/est1");
      expect(req.request.method).toEqual('POST');
    });

    it('should error on total labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getTotalLabor('est1').subscribe((success) => { }, (error) => { });

      const req = httpTestingController.expectOne("http://service/closeouts/labor/completelabor/est1").error(new ErrorEvent('network error'))
      expect(req).toBeFalsy();
    });
  });

  describe('saveLabor()', () => {
    it('should save labor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveLabor({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/labor");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('saveLaborUsingLineItemData()', () => {
    it('should save labor using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveLaborUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/labor");
      expect(req.request.method).toEqual('POST');
    });
  });

  // EQUIPMENT
  describe('getEquipment()', () => {
    it('should get equipment', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getEquipment('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/equipment/est1");
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveEquipment()', () => {
    it('should save equipment', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveEquipment({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/equipment");
      expect(req.request.method).toEqual('POST');
    });
  });

  // GENERAL EXPENSES
  describe('getGeneralExpense()', () => {
    it('should get general expense', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getGeneralExpense('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/generalexpense/est1");
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveGeneralExpense()', () => {
    it('should save general expense', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveGeneralExpense({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/generalexpense");
      expect(req.request.method).toEqual('POST');
    });
  });

  // SUBCONTRACTORS
  describe('getSub()', () => {
    it('should get subcontractor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getSub('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/subcontractor/est1");
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveSub()', () => {
    it('should save subcontractor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveSub({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/subcontractor");
      expect(req.request.method).toEqual('POST');
    });
  });

  // FINAL PRICING
  describe('getFinalPricing()', () => {
    it('should get final pricing', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getFinalPricing('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/est1");
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getFinalPricingUsingLineItemData()', () => {
    it('should get final pricing using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getFinalPricingUsingLineItemData('est1', {}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/finalpricing/est1");
      expect(req.request.method).toEqual('POST');
    });

    it('should error on final pricing', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getFinalPricingUsingLineItemData('est1', {}).subscribe((success) => { }, (error) => { });

      const req = httpTestingController.expectOne("http://service/closeouts/v2/finalpricing/est1").error(new ErrorEvent('network error'))
      expect(req).toBeFalsy();
    });
  });

  describe('saveFinalPricing()', () => {
    it('should save final pricing', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveFinalPricing({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustRentalEquipment()', () => {
    it('should adjust rental equipment', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.adjustRentalEquipment({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/rentalequipment");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustRentalEquipmentUsingLineItemData()', () => {
    it('should adjust rental equipment using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.adjustRentalEquipmentUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/finalpricing/rentalequipment");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustGeneralExpense()', () => {
    it('should adjust general expense', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.adjustGeneralExpense({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/generalexpense");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustGeneralExpenseUsingLineItemData()', () => {
    it('should adjust general expense using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.adjustGeneralExpenseUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/finalpricing/generalexpense");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustSubContractor()', () => {
    it('should adjust subcontractor', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.adjustSubContractor({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/subcontractor");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustSubContractorUsingLineItemData()', () => {
    it('should adjust sub contractors using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.adjustSubContractorUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/finalpricing/subcontractor");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateMaterialPricing()', () => {
    it('should update material pricing', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.updateMaterialPricing({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/material");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateMaterialPricingUsingLineItemData()', () => {
    it('should update material pricing using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = 'http://service/closeouts';

      closeoutService.updateMaterialPricingUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/material');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateLaborPricing()', () => {
    it('should update labor pricing', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.updateLaborPricing({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/labor");
      expect(req.request.method).toEqual('POST');
    });
  });


  describe('updateLaborPricingUsingLineItemData()', () => {
    it('should update labor pricing using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = 'http://service/closeouts';

      closeoutService.updateLaborPricingUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/labor');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateFinalPricingTotals()', () => {
    it('should update totals', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.updateFinalPricingTotals({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/finalpricing/totals");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateFinalPricingTotalsUsingLineItemData()', () => {
    it('should update totals using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.updateFinalPricingTotalsUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/v2/finalpricing/totals");
      expect(req.request.method).toEqual('POST');
    });
  });

  // BREAKDOWN
  describe('getBreakdown()', () => {
    it('should get breakdown', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.getBreakdown('est1').subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/breakdown/est1");
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getBreakdownUsingLineItemData()', () => {
    it('should get breakdown using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = 'http://service/closeouts';

      closeoutService.getBreakdownUsingLineItemData('est1', {}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/breakdown/est1');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('saveBreakdown()', () => {
    it('should save breakdown', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = "http://service/closeouts";

      closeoutService.saveBreakdown({}).subscribe();

      const req = httpTestingController.expectOne("http://service/closeouts/breakdown");
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('saveBreakdownUsingLineItemData()', () => {
    it('should save breakdown using line item data', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.closeoutURI = 'http://service/closeouts';

      closeoutService.saveBreakdownUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/breakdown/');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('closeout using line item service data', () => {
    it('should load the total labor from the estimate line item service', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.estimateLineItemURI = 'http://estimatelineitem.service';

      closeoutService.getTotalLaborFromLineItem('test').subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/labor/total/test');
      expect(request.request.method).toEqual('GET');
    });

    it('should load the total price from the estimate line item service', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.estimateLineItemURI = 'http://estimatelineitem.service';

      closeoutService.getTotalPriceFromLineItem('test').subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/price/total/test');
      expect(request.request.method).toEqual('GET');
    });

    it('should load the labor details from the estimate line item service', () => {
      const configStub: CloseoutConfig = TestBed.inject(CloseoutConfig);
      configStub.estimateLineItemURI = 'http://estimatelineitem.service';

      closeoutService.getLaborDetailFromLineItem('test').subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/labor/detail/test');
      expect(request.request.method).toEqual('GET');
    });
  });
});
