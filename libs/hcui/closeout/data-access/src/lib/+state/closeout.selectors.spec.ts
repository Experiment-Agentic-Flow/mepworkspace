import { SortingService } from '@hcworkspace/shared/utilities/sorting';
import {
  Breakdown,
  BreakdownPayloadModel,
  ContractPayloadModel,
  EquipmentPayloadModel,
  GeneralExpensePayloadModel,
  LaborPayloadModel,
} from '../models';
import { closeoutQuery } from './closeout.selectors';

describe('Closeout Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let storeState: any = null;

  beforeEach(() => {
    const createLabor = (id: string): LaborPayloadModel => ({
      id: id,
      estimateId: null,
      rateType: null,
      crewItemList: null,
      indirectLaborCrewItemList: null,
      blended: null,
      crewCostPerHour: null,
      directLaborTotalHours: null,
      directLaborCostTotal: null,
      indirectLaborCostTotal: null,
      indirectLaborHoursTotal: null,
      totalHours: null,
      laborCostTotal: null,
      directStarted: false,
      indirectStarted: false,
      breakdownStarted: false,
    });

    const createEquipment = (id: string): EquipmentPayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        equipmentList: [],
        equipmentInitialCost: 0,
        equipmentTotalCost: 0,
      };

    const createGeneralExpense = (id: string): GeneralExpensePayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        generalExpenseList: [],
        generalExpenseInitialCost: 0,
        generalExpenseTotalCost: 0,
      };

    const createSub = (id: string): ContractPayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        groups: [],
      };

    const createBreakdown = (id: string): BreakdownPayloadModel =>
      <any>{
        id: id,
        estimateId: '',
        selectedBreakdown: null,
        globalFactors: [],
        systemBreakdowns: [],
        drawingBreakdowns: [],
        unfactoredLaborHours: 0,
        totalLaborFactor: 0,
        totalLaborHours: 0,
        wbsBreakdowns: [],
      };

    storeState = {
      closeout: {
        labor: createLabor('AAA'),
        equipment: createEquipment('BBB'),
        error: ERROR_MSG,
        laborLoaded: true,
        generalExpense: createGeneralExpense('CCC'),
        sub: createSub('DDD'),
        finalPricing: null,
        selectedLaborTotalId: null,
        equipmentLoaded: true,
        generalExpenseLoaded: true,
        subSaving: true,
        subLoaded: true,
        finalPricingLoaded: true,
        breakdownLoaded: true,
        breakdown: createBreakdown('EEE'),
      },
    };
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = closeoutQuery.getError(storeState);
    expect(result).toEqual(ERROR_MSG);
  });

  // Labor
  it("getLoadedLabor() should return the current 'loaded' status", () => {
    const result = closeoutQuery.getLoadedLabor(storeState);
    expect(result).toEqual(true);
  });

  describe('getLabor()', () => {
    it('should return labor', () => {
      const result = closeoutQuery.getLabor(storeState);
      expect(result.id).toEqual('AAA');
    });

    it('should return null', () => {
      storeState.closeout.laborLoaded = false;
      const result = closeoutQuery.getLabor(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getCrewRateList()', () => {
    it('should return crew rate list', () => {
      storeState.closeout.labor.crewItemList = [{ id: '42' }];
      const result = closeoutQuery.getCrewRateList(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return empty list', () => {
      storeState.closeout.laborLoaded = false;
      const result = closeoutQuery.getCrewRateList(storeState);
      expect(result.length).toEqual(0);
    });
  });

  // Equpment
  it("getLoadedEquipment() should return the current 'loaded' status", () => {
    const result = closeoutQuery.getLoadedEquipment(storeState);
    expect(result).toEqual(true);
  });

  describe('getEquipment()', () => {
    it('should return equipment', () => {
      const result = closeoutQuery.getEquipment(storeState);
      expect(result.id).toEqual('BBB');
    });

    it('should return null', () => {
      storeState.closeout.equipmentLoaded = false;
      const result = closeoutQuery.getEquipment(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getEquipmentList()', () => {
    it('should return equipment list', () => {
      storeState.closeout.equipment.equipmentList = [{ id: '42' }];
      const result = closeoutQuery.getEquipmentList(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return empty list', () => {
      storeState.closeout.equipmentLoaded = false;
      const result = closeoutQuery.getEquipmentList(storeState);
      expect(result.length).toEqual(0);
    });
  });

  // General expense
  it("getLoadedGeneralExpense() should return the current 'loaded' status", () => {
    const result = closeoutQuery.getLoadedGeneralExpense(storeState);
    expect(result).toEqual(true);
  });

  describe('getGeneralExpense()', () => {
    it('should return general expense', () => {
      const result = closeoutQuery.getGeneralExpense(storeState);
      expect(result.id).toEqual('CCC');
    });

    it('should return null', () => {
      storeState.closeout.generalExpenseLoaded = false;
      const result = closeoutQuery.getGeneralExpense(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getGeneralExpenseList()', () => {
    it('should return general expense list', () => {
      storeState.closeout.generalExpense.generalExpenseList = [{ id: '42' }];
      const result = closeoutQuery.getGeneralExpenseList(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return empty list', () => {
      storeState.closeout.generalExpenseLoaded = false;
      const result = closeoutQuery.getEquipmentList(storeState);
      expect(result.length).toEqual(0);
    });
  });

  // Subcontractors
  it("getSavingSub() should return the current 'subSaving' status", () => {
    const result = closeoutQuery.getSavingSub(storeState);
    expect(result).toEqual(true);
  });

  it("getLoadedSub() should return the current 'subLoaded' status", () => {
    const result = closeoutQuery.getLoadedSub(storeState);
    expect(result).toEqual(true);
  });

  describe('getSub()', () => {
    it('should return subcontractor', () => {
      const result = closeoutQuery.getSub(storeState);
      expect(result.id).toEqual('DDD');
    });

    it('should return null', () => {
      storeState.closeout.subLoaded = false;
      const result = closeoutQuery.getSub(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getSubGroup()', () => {
    it('should return subcontractor groups', () => {
      storeState.closeout.sub.groups = [{ id: '42' }];
      const result = closeoutQuery.getSubGroup(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return empty list', () => {
      storeState.closeout.subLoaded = false;
      const result = closeoutQuery.getSubGroup(storeState);
      expect(result.length).toEqual(0);
    });
  });

  // Final pricing
  it("getLoadedFinalPricing() should return the current 'loaded' status", () => {
    const result = closeoutQuery.getLoadedFinalPricing(storeState);
    expect(result).toEqual(true);
  });

  describe('getFinalPricing()', () => {
    it('should return final pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{};
      const result = closeoutQuery.getFinalPricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getFinalPricing(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getQuotationReportFinalPricingTotal()', () => {
    it('should return closeoutFinalPricingTotal from quotationReport', () => {
      storeState.closeout.quotationReport = { closeoutFinalPricingTotal: 4500 };

      const result = closeoutQuery.getQuotationReportFinalPricingTotal(storeState);

      expect(result).toEqual(4500);
    });

    it('should return null when quotationReport is not defined', () => {
      storeState.closeout.quotationReport = undefined;

      const result = closeoutQuery.getQuotationReportFinalPricingTotal(storeState);

      expect(result).toBeNull();
    });
  });

  describe('getMaterialPricing()', () => {
    it('should return material pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{ materialPricing: {} };
      const result = closeoutQuery.getMaterialPricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing.materialPricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getMaterialPricing(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getLaborPricing()', () => {
    it('should return labour pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{ laborPricing: {} };
      const result = closeoutQuery.getLaborPricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing.laborPricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getLaborPricing(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getRentalEquipmentPricing()', () => {
    it('should return rental equipment pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{ rentalEquipmentPricing: {} };
      const result = closeoutQuery.getRentalEquipmentPricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing.rentalEquipmentPricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getRentalEquipmentPricing(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getGeneralExpensePricing()', () => {
    it('should return general expense pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{ generalExpensePricing: {} };
      const result = closeoutQuery.getGeneralExpensePricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing.generalExpensePricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getGeneralExpensePricing(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getSubcontractorPricing()', () => {
    it('should return subcontractor pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{ subContractorsPricing: {} };
      const result = closeoutQuery.getSubcontractorPricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing.subContractorsPricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getSubcontractorPricing(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getQuotesPricing()', () => {
    it('should return quotes pricing', () => {
      storeState.closeout.finalPricingLoaded = true;
      storeState.closeout.finalPricing = <any>{ quotesPricing: {} };
      const result = closeoutQuery.getQuotesPricing(storeState);
      expect(result).toEqual(storeState.closeout.finalPricing.quotesPricing);
    });

    it('should return null', () => {
      storeState.closeout.finalPricingLoaded = false;
      const result = closeoutQuery.getQuotesPricing(storeState);
      expect(result).toBeNull();
    });
  });

  // Breakdown
  it("getLoadedBreakdown() should return the current 'loaded' status", () => {
    const result = closeoutQuery.getLoadedBreakdown(storeState);
    expect(result).toEqual(true);
  });

  describe('getBreakdown()', () => {
    it('should return breakdown with sorted wbsBreakdowns', () => {
      const wbsBreakdowns = [
        { id: '1', name: 'test' },
        { id: '2', name: 'Test' },
        { id: '3', name: 'test 12' },
        { id: '4', name: 'a     b    c    f' },
        { id: '5', name: 'test 14' },
        { id: '6', name: 'test 1' },
        { id: '7', name: 'a  b    c    d  e' },
      ] as Breakdown[];

      const expectedWbsBreakdown = [
        { id: '7', name: 'a  b    c    d  e' },
        { id: '4', name: 'a     b    c    f' },
        { id: '1', name: 'test' },
        { id: '2', name: 'Test' },
        { id: '6', name: 'test 1' },
        { id: '3', name: 'test 12' },
        { id: '5', name: 'test 14' },
      ] as Breakdown[];

      const modifiedStoreState = {
        closeout: {
          ...storeState,
          breakdown: {
            ...storeState.closeout.breakdown,
            wbsBreakdowns: wbsBreakdowns,
          },
          breakdownLoaded: true,
        },
      };

      SortingService.sortDataByProperty = jest.fn().mockReturnValue(expectedWbsBreakdown);

      const result = closeoutQuery.getBreakdown(modifiedStoreState);

      expect(result.id).toEqual('EEE');
      expect(result.wbsBreakdowns).toEqual(expectedWbsBreakdown);
      expect(SortingService.sortDataByProperty).toHaveBeenCalledWith(wbsBreakdowns, 'name');
    });

    it('should return null when breakdownLoaded not loaded', () => {
      storeState.closeout.breakdownLoaded = false;
      const result = closeoutQuery.getBreakdown(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getGlobalFactor()', () => {
    it('should return global factors', () => {
      storeState.closeout.breakdown.globalFactors = [{ id: '42' }];
      const result = closeoutQuery.getGlobalFactor(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return null', () => {
      storeState.closeout.breakdownLoaded = false;
      const result = closeoutQuery.getGlobalFactor(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getSystemBreakdownList()', () => {
    it('should return system breakdowns', () => {
      storeState.closeout.breakdown.systemBreakdowns = [{ id: '42' }];
      const result = closeoutQuery.getSystemBreakdownList(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return empty list', () => {
      storeState.closeout.breakdownLoaded = false;
      const result = closeoutQuery.getSystemBreakdownList(storeState);
      expect(result.length).toEqual(0);
    });
  });

  describe('getDrawingBreakdownList()', () => {
    it('should return drawing breakdowns', () => {
      storeState.closeout.breakdown.drawingBreakdowns = [{ id: '42' }];
      const result = closeoutQuery.getDrawingBreakdownList(storeState);
      expect(result.length).toEqual(1);
      expect(result[0].id).toEqual('42');
    });

    it('should return empty list', () => {
      storeState.closeout.breakdownLoaded = false;
      const result = closeoutQuery.getDrawingBreakdownList(storeState);
      expect(result.length).toEqual(0);
    });
  });

  describe('getStatus()', () => {
    it('should return isBusy from state', () => {
      storeState.closeout.isBusy = false;
      const result = closeoutQuery.getStatus(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('closeout using line item data', () => {
    it("getLineItemTotalLaborAndPrice() should return the value of 'lineItemTotalLaborAndPrice'", () => {
      const storeState = {
        closeout: {
          lineItemTotalLaborAndPrice: {
            totalPrice: 10,
            totalLabor: 12,
          },
        },
      };
      const result = closeoutQuery.getLineItemTotalLaborAndPrice(storeState);

      expect(result.totalLabor).toBe(12);
      expect(result.totalPrice).toBe(10);
    });

    it("getLineItemBreakdowns() should return the value of 'lineItemBreakdowns'", () => {
      let lineItemBreakdowns = {
        drawingBreakdowns: [{ name: 'drawings', summaryLaborHours: 1.66 }],
        wbsBreakdowns: [{ name: 'wbs', summaryLaborHours: 1.66 }],
      };

      const storeState = {
        closeout: {
          lineItemBreakdowns: lineItemBreakdowns,
        },
      };
      const result = closeoutQuery.getLineItemBreakdowns(storeState);

      expect(result).toEqual(lineItemBreakdowns);
    });
  });

  describe('getCostAllocations()', () => {
    it('should return costAllocations from state', () => {
      const costAllocations = [
        {
          id: 'ca-1',
          estimateId: 'est-1',
          description: 'Labor',
          costGroupName: 'Labor',
          costGroupId: 'cg-1',
          costItemId: 'ci-1',
          cost: 100,
          wbsCostAllocations: [],
        },
        {
          id: 'ca-2',
          estimateId: 'est-1',
          description: 'Material',
          costGroupName: 'Material',
          costGroupId: 'cg-2',
          costItemId: 'ci-2',
          cost: 200,
          wbsCostAllocations: [],
        },
      ];
      storeState.closeout.costAllocations = costAllocations;
      const result = closeoutQuery.getCostAllocations(storeState);
      expect(result).toEqual(costAllocations);
      expect(result.length).toEqual(2);
    });

    it('should return empty array when no cost allocations', () => {
      storeState.closeout.costAllocations = [];
      const result = closeoutQuery.getCostAllocations(storeState);
      expect(result).toEqual([]);
    });
  });
});
