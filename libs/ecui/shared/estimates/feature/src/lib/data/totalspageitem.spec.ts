import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from './totalspageitem';
import { TotalsPageItemDto } from './totalspageitemdto';
import { Estimate } from './estimate';
import { EstimateDataSource } from './estimate-data-source';

describe('TotalsPageItem', () => {
  describe('loadItemsIntoEstimate', () => {
    it('should create net cost and grand total items when they are not present in the dto list', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);

      const mockEda = <any>{
        addItem() {},
        updateItem() {},
        deleteItem() {},
      };
      const mockTrans = <any>{
        translate() {
          return 'trans';
        },
      };

      const dto = new TotalsPageItemDto();
      dto.id = 'id1';
      dto.order = 1;
      dto.name = 'first';
      dto.type = TotalsPageItemType.Markup;

      const dto1 = new TotalsPageItemDto();
      dto1.id = 'id2';
      dto1.order = 2;
      dto1.type = TotalsPageItemType.Subtotal;
      dto1.name = 'second';

      const dto2 = new TotalsPageItemDto();
      dto2.id = 'id3';
      dto2.order = 3;
      dto2.type = TotalsPageItemType.Subtotal;
      dto2.name = 'third';

      const spyAdd = jest.spyOn(mockEda, 'addItem');
      TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1, dto2], [], mockEda, mockTrans);

      expect(spyAdd).toHaveBeenCalledTimes(2);
      expect(estimate.totalsPageItems.length).toBe(5);

      const items = estimate.totalsPageItems.getAll();
      const netCostItem = items.find((i) => i.type === TotalsPageItemType.NetCosts);
      const grandTotalItem = items.find((i) => i.type === TotalsPageItemType.GrandTotal);
      expect(netCostItem).toBeDefined();
      expect(grandTotalItem).toBeDefined();
      expect(netCostItem.name).toBe('trans');
      expect(grandTotalItem.name).toBe('trans');
      expect(netCostItem.order).toBe(0);
      expect(grandTotalItem.order).toBe(0);
    });

    it('should use existing net cost and grand total items when they are present in the dto list', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);

      const mockEda = <any>{
        addItem() {},
        updateItem() {},
        deleteItem() {},
      };
      const mockTrans = <any>{
        translate() {
          return 'trans';
        },
      };

      const dto = new TotalsPageItemDto();
      dto.id = 'id1';
      dto.order = 0;
      dto.name = 'first';
      dto.type = TotalsPageItemType.Markup;

      const dto1 = new TotalsPageItemDto();
      dto1.id = 'id2';
      dto1.order = 0;
      dto1.type = TotalsPageItemType.NetCosts;
      dto1.name = 'net costs';

      const dto2 = new TotalsPageItemDto();
      dto2.id = 'id3';
      dto2.order = 0;
      dto2.type = TotalsPageItemType.GrandTotal;
      dto2.name = 'grand total';

      const spyAdd = jest.spyOn(mockEda, 'addItem');
      TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1, dto2], [], mockEda, mockTrans);

      expect(spyAdd).not.toHaveBeenCalled();
      expect(estimate.totalsPageItems.length).toBe(3);

      const items = estimate.totalsPageItems.getAll();
      const netCostItem = items.find((i) => i.type === TotalsPageItemType.NetCosts);
      const grandTotalItem = items.find((i) => i.type === TotalsPageItemType.GrandTotal);
      expect(netCostItem).toBeDefined();
      expect(grandTotalItem).toBeDefined();
      expect(netCostItem.name).toBe('net costs');
      expect(grandTotalItem.name).toBe('grand total');
    });

    it('should assign sequential order to items when their order is 0', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);

      const mockEda = <any>{ addItem() {}, updateItem() {}, deleteItem() {} };
      const mockTrans = <any>{
        translate() {
          return 'trans';
        },
      };

      const dto = new TotalsPageItemDto();
      dto.id = 'id1';
      dto.order = 0;
      dto.name = 'first';
      dto.type = TotalsPageItemType.Markup;

      const dto1 = new TotalsPageItemDto();
      dto1.id = 'id2';
      dto1.order = 0;
      dto1.type = TotalsPageItemType.Subtotal;
      dto1.name = 'second';

      jest.spyOn(mockEda, 'addItem');
      TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1], [], mockEda, mockTrans);

      const items = estimate.totalsPageItems.getAll();
      const markupItem = items.find((i) => i.name === 'first');
      const subtotalItem = items.find((i) => i.name === 'second');
      expect(markupItem.order).toBe(1);
      expect(subtotalItem.order).toBe(2);
    });
  });

  describe('sort', () => {
    it('should place NetCosts first and GrandTotal last when items have mixed types and orders', () => {
      const netCost = new TotalsPageItem('', 'nc', 'Net Costs', TotalsPageItemType.NetCosts);
      const grandTotal = new TotalsPageItem('', 'gt', 'Grand Total', TotalsPageItemType.GrandTotal);
      const item1 = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
      const item2 = new TotalsPageItem('', '2', 'item2', TotalsPageItemType.Spacer);

      item1.order = 3;
      item2.order = 100;
      const result = [item2, grandTotal, item1, netCost].sort((a, b) => TotalsPageItem.sort(a, b));

      expect(result[0].name).toBe('Net Costs');
      expect(result[0].type).toBe(TotalsPageItemType.NetCosts);
      expect(result[1].name).toBe('item1');
      expect(result[1].order).toBe(3);
      expect(result[2].name).toBe('item2');
      expect(result[2].order).toBe(100);
      expect(result[3].name).toBe('Grand Total');
      expect(result[3].type).toBe(TotalsPageItemType.GrandTotal);
    });

    it('should return 0 when two items have equal order and neither is NetCosts or GrandTotal', () => {
      const item1 = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup);
      const item2 = new TotalsPageItem('', '2', 'item2', TotalsPageItemType.Subtotal);
      item1.order = 5;
      item2.order = 5;

      expect(TotalsPageItem.sort(item1, item2)).toBe(0);
    });

    it('should return negative when a has lower order than b and neither is NetCosts or GrandTotal', () => {
      const item1 = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup);
      const item2 = new TotalsPageItem('', '2', 'item2', TotalsPageItemType.Subtotal);
      item1.order = 2;
      item2.order = 10;

      expect(TotalsPageItem.sort(item1, item2)).toBeLessThan(0);
    });

    it('should return positive when a has higher order than b and neither is NetCosts or GrandTotal', () => {
      const item1 = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup);
      const item2 = new TotalsPageItem('', '2', 'item2', TotalsPageItemType.Subtotal);
      item1.order = 10;
      item2.order = 2;

      expect(TotalsPageItem.sort(item1, item2)).toBeGreaterThan(0);
    });
  });

  describe('general', () => {
    it('should cover default helper methods', () => {
      // COVERAGE_ONLY
      expect(TotalsPageItem.defaultRecord()).toBeDefined();
      TotalsPageItem.resetDefaults();
      expect(TotalsPageItem.defaultObject()).toBeDefined();

      let subject = new TotalsPageItem('eid', 'id');
      TotalsPageItem.resetDefaults();
      expect(subject.defaultObjectKeys()).toBeDefined();

      subject.type = TotalsPageItemType.GrandTotal;
      subject.clearCalculatedTotals([]);
    });
  });
});
