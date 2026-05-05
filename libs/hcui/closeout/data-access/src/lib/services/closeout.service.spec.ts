import { TestBed } from '@angular/core/testing';
import { CloseoutService } from './closeout.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { DeleteWbsCostAllocationRequest } from '@hcworkspace/hcui/closeout/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('CloseoutService', () => {
  let httpTestingController: HttpTestingController;
  let closeoutService: any;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimateId = signal('estimate1');

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CloseoutService,
        { provide: CLOSEOUT_CONFIG_BASE_URI, useFactory: () => 'http://service/closeouts' },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    closeoutService = TestBed.inject(CloseoutService);
  });

  it('should be created', () => {
    const service: CloseoutService = TestBed.inject(CloseoutService);
    expect(service).toBeTruthy();
  });

  // LABOUR
  describe('getLabor()', () => {
    it('should get labor', () => {
      closeoutService.getLabor('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/labor/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getTotalLabor()', () => {
    it('should get total labor', () => {
      closeoutService.getTotalLabor('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/labor/completelabor/est1');
      expect(req.request.method).toEqual('GET');
    });

    it('should error on total labor', () => {
      closeoutService.getTotalLabor('est1').subscribe(
        (success) => {},
        (error) => {}
      );

      const req = httpTestingController
        .expectOne('http://service/closeouts/labor/completelabor/est1')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('getTotalLaborUsingLineItemData()', () => {
    it('should get total labor using line item data', () => {
      closeoutService.getTotalLaborUsingLineItemData('est1', {}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/labor/completelabor/est1');
      expect(req.request.method).toEqual('POST');
    });

    it('should error on total labor', () => {
      closeoutService.getTotalLabor('est1').subscribe(
        (success) => {},
        (error) => {}
      );

      const req = httpTestingController
        .expectOne('http://service/closeouts/labor/completelabor/est1')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('saveLabor()', () => {
    it('should save labor', () => {
      closeoutService.saveLabor({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/labor');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('saveLaborUsingLineItemData()', () => {
    it('should save labor using line item data', () => {
      closeoutService.saveLaborUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/labor');
      expect(req.request.method).toEqual('POST');
    });
  });

  // EQUIPMENT
  describe('getEquipment()', () => {
    it('should get equipment', () => {
      closeoutService.getEquipment('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/equipment/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveEquipment()', () => {
    it('should save equipment', () => {
      closeoutService.saveEquipment({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/equipment');
      expect(req.request.method).toEqual('POST');
    });
  });

  // GENERAL EXPENSES
  describe('getGeneralExpense()', () => {
    it('should get general expense', () => {
      closeoutService.getGeneralExpense('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/generalexpense/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveGeneralExpense()', () => {
    it('should save general expense', () => {
      closeoutService.saveGeneralExpense({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/generalexpense');
      expect(req.request.method).toEqual('POST');
    });
  });

  // SUBCONTRACTORS
  describe('getSub()', () => {
    it('should get subcontractor', () => {
      closeoutService.getSub('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/subcontractor/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('saveSub()', () => {
    it('should save subcontractor', () => {
      closeoutService.saveSub({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/subcontractor');
      expect(req.request.method).toEqual('POST');
    });
  });

  // FINAL PRICING
  describe('getFinalPricing()', () => {
    it('should get final pricing', () => {
      closeoutService.getFinalPricing('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getFinalPricingUsingLineItemData()', () => {
    it('should get final pricing using line item data', () => {
      closeoutService.getFinalPricingUsingLineItemData('est1', {}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/est1');
      expect(req.request.method).toEqual('POST');
    });

    it('should error on final pricing', () => {
      closeoutService.getFinalPricingUsingLineItemData('est1', {}).subscribe(
        (success) => {},
        (error) => {}
      );

      const req = httpTestingController
        .expectOne('http://service/closeouts/v2/finalpricing/est1')
        .error(new ErrorEvent('network error'));
      expect(req).toBeFalsy();
    });
  });

  describe('saveFinalPricing()', () => {
    it('should save final pricing', () => {
      closeoutService.saveFinalPricing({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustRentalEquipment()', () => {
    it('should adjust rental equipment', () => {
      closeoutService.adjustRentalEquipment({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/rentalequipment');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustRentalEquipmentUsingLineItemData()', () => {
    it('should adjust rental equipment using line item data', () => {
      closeoutService.adjustRentalEquipmentUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/rentalequipment');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustGeneralExpense()', () => {
    it('should adjust general expense', () => {
      closeoutService.adjustGeneralExpense({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/generalexpense');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustGeneralExpenseUsingLineItemData()', () => {
    it('should adjust general expense using line item data', () => {
      closeoutService.adjustGeneralExpenseUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/generalexpense');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustSubContractor()', () => {
    it('should adjust subcontractor', () => {
      closeoutService.adjustSubContractor({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/subcontractor');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustSubContractorUsingLineItemData()', () => {
    it('should adjust sub contractors using line item data', () => {
      closeoutService.adjustSubContractorUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/subcontractor');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('adjustQuotesPricingUsingLineItemData()', () => {
    it('should adjust quotes pricing using line item data', () => {
      closeoutService.adjustQuotesPricingUsingLineItemData({}).subscribe();
      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/quotes');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateMaterialPricing()', () => {
    it('should update material pricing', () => {
      closeoutService.updateMaterialPricing({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/material');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateMaterialPricingUsingLineItemData()', () => {
    it('should update material pricing using line item data', () => {
      closeoutService.updateMaterialPricingUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/material');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateLaborPricing()', () => {
    it('should update labor pricing', () => {
      closeoutService.updateLaborPricing({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/labor');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateLaborPricingUsingLineItemData()', () => {
    it('should update labor pricing using line item data', () => {
      closeoutService.updateLaborPricingUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/labor');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateFinalPricingTotals()', () => {
    it('should update totals', () => {
      closeoutService.updateFinalPricingTotals({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/finalpricing/totals');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('updateFinalPricingTotalsUsingLineItemData()', () => {
    it('should update totals using line item data', () => {
      closeoutService.updateFinalPricingTotalsUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/finalpricing/totals');
      expect(req.request.method).toEqual('POST');
    });
  });

  // BREAKDOWN
  describe('getBreakdown()', () => {
    it('should get breakdown', () => {
      closeoutService.getBreakdown('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/breakdown/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getBreakdownUsingLineItemData()', () => {
    it('should get breakdown using line item data', () => {
      closeoutService.getBreakdownUsingLineItemData('est1', {}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/breakdown/est1');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('saveBreakdown()', () => {
    it('should save breakdown', () => {
      closeoutService.saveBreakdown({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/breakdown');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('saveBreakdownUsingLineItemData()', () => {
    it('should save breakdown using line item data', () => {
      closeoutService.saveBreakdownUsingLineItemData({}).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/v2/breakdown/');
      expect(req.request.method).toEqual('POST');
    });
  });

  describe('closeout using line item service data', () => {
    it('should load the total labor from the estimate line item service', () => {
      closeoutService.getTotalLaborFromLineItem('test').subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/v1/test/view/total-labor');
      expect(request.request.method).toEqual('GET');
    });

    it('should load the total price from the estimate line item service', () => {
      closeoutService.getTotalPriceFromLineItem('test').subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/v1/test/view/total-price/');
      expect(request.request.method).toEqual('GET');
    });

    it('should load the labor details from the estimate line item service', () => {
      closeoutService.getLaborBreakdown('test').subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/v1/test/view/labor-breakdown');
      expect(request.request.method).toEqual('GET');
    });
  });

  describe('getCostAllocation()', () => {
    it('should get cost allocation by estimate id', () => {
      closeoutService.getCostAllocation('est1').subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/costallocation/est1');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('updateCostAllocation()', () => {
    it('should post cost allocation updates for the given estimate id', () => {
      const updates = [{ wbsId: 'wbs-1', amount: 500 }];

      closeoutService.updateCostAllocation(updates).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/costallocation');
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ updateWbsCostAllocations: updates, estimateId: 'estimate1' });
    });
  });

  describe('deleteCostAllocation()', () => {
    it('should delete a cost allocation', () => {
      const payload: DeleteWbsCostAllocationRequest = {
        estimateId: 'est1',
        costAllocationIds: ['ca-1'],
        tagIds: ['t1'],
      } as DeleteWbsCostAllocationRequest;

      closeoutService.deleteCostAllocation(payload).subscribe();

      const req = httpTestingController.expectOne('http://service/closeouts/costallocation');
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.body).toEqual(payload);
    });
  });
});
