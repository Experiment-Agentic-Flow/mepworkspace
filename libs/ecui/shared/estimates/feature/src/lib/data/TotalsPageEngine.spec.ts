import { ConditionCriteria, ConditionInfo, DataType } from '@hcworkspace/ecui/utils-common-model';
import { CostItem } from './cost-item';
import { EstimateItem } from './estimate-item';
import { TotalsPageEngine } from './TotalsPageEngine';
import { TotalsPageItem, TotalsPageItemType, MarkupCalcType } from './totalspageitem';
import { TotalsPageRowItemType } from './totals-page-row-item';
import { CostType } from './cost-type';
import { CostCategory, CostTypeFlags } from '@hcworkspace/ecui/shared/cost-types/model';

describe('TotalsPageEngine', () => {
  const eid = 'eid';
  let engine: TotalsPageEngine;

  beforeEach(() => {
    engine = new TotalsPageEngine();
    expect(engine.isCalculating).toBe(false);

    const markup0 = new TotalsPageItem(eid, '0');
    markup0.type = TotalsPageItemType.NetCosts;
    markup0.rowType = TotalsPageRowItemType.Subtotal;

    const markup1 = new TotalsPageItem(eid, '1');
    markup1.type = TotalsPageItemType.Markup;
    markup1.calcType = MarkupCalcType.Percent;
    markup1.value = 10;

    const markup2 = new TotalsPageItem(eid, '2');
    markup2.type = TotalsPageItemType.Markup;
    markup2.calcType = MarkupCalcType.MarginPercent;
    markup2.value = 10;

    const markup3 = new TotalsPageItem(eid, '3');
    markup3.type = TotalsPageItemType.Markup;
    markup3.calcType = MarkupCalcType.PerHour;
    markup3.value = 10;

    const markup4 = new TotalsPageItem(eid, '4');
    markup4.type = TotalsPageItemType.Markup;
    markup4.calcType = MarkupCalcType.LumpSum;
    markup4.value = 10;

    const markup5 = new TotalsPageItem(eid, '5');
    markup5.type = TotalsPageItemType.GrandTotal;
    markup5.rowType = TotalsPageRowItemType.Subtotal;

    engine.markups = [markup0, markup1, markup2, markup3, markup4, markup5];

    let item = new EstimateItem(eid, 'i1');
    let cost = new CostItem(eid, '3');

    let costType = new CostType(eid, '4', 'Labor', 'Labor', CostCategory.Labor);

    cost.costType = costType;

    cost.rate = 20;
    cost.conversion = 0.1;
    cost.unitCost = 2;
    cost.unitCostAdjusted = 2;
    item.costItemsByCode = {};
    item.costItemsByCode['Labor'] = cost;
    item.totalUnitCost = 2;
    item.takeoffQuantity = 100;
    item.takeoffQuantityMultiplier = 1;
    item.takeoffQuantityAdjusted = 100;
    cost.total = 200;
    cost.quantity = 10;
    cost.quantityAdjusted = 10;
    item.total = 200;
    cost.totalAdjusted = 200;
    item.recalcGrandTotalAndUnitCost(false);

    engine.items = [item];
    engine.costTypeCodes = ['Labor'];
  });

  describe('start', () => {
    it('should calculate gross totals and rows when markup types include percent, margin, per hour, and lump sum', (done: DoneFn) => {
      engine.start();
      expect(engine.isCalculating).toBe(true);

      engine.done$.subscribe(() => {
        expect(engine.isCalculating).toBe(false);
        expect(engine.gross.length).toBe(6); // one entry per totals page item
        expect(engine.gross[5].length).toBe(1); // one item
        expect(engine.gross[5][0].length).toBe(1); // one cost type
        expect(engine.gross[5][0][0].length).toBe(1); // grand total slot

        // net cost:200  + 10%:20 + 10% margin:22.22 + $10/hr:100 + $10 lump sum:10 = 352
        const grossTotal = Math.floor(200 + 20 + 22.22 + 100 + 10);
        const grossFromGrid = Math.floor(engine.gross[5][0][0][0]);
        expect(grossFromGrid).toBe(grossTotal);
        expect(Math.floor(engine.items[0].grossTotal)).toBe(grossTotal);

        expect(engine.rows.length).toBe(6);
        expect(engine.rows[5].length).toBe(2);
        expect(Math.floor(engine.rows[5][1])).toBe(grossTotal);

        // net costs row should reflect the item total
        expect(engine.rows[0].length).toBe(2);
        expect(Math.floor(engine.rows[0][1])).toBe(200);

        done();
      });
    });

    it('should exclude per-hour markup when cost type has no hours and calculate correct gross total', (done: DoneFn) => {
      const materialCostType = new CostType(eid, '4', 'Material', 'Material', CostCategory.Material);
      const item = engine.items[0];
      const cost = item.costItemsByCode['Labor'];
      cost.costType = materialCostType;
      item.costItemsByCode = {};
      item.costItemsByCode['Material'] = cost;
      engine.costTypeCodes = ['Material'];

      engine.start();

      engine.done$.subscribe(() => {
        expect(engine.gross.length).toBe(6); // one entry per totals page item
        expect(engine.gross[5].length).toBe(1); // one item
        expect(engine.gross[5][0].length).toBe(1); // one cost type
        expect(engine.gross[5][0][0].length).toBe(1); // grand total slot

        // net cost:200  + 10%:20 + 10% margin:22.22 + $0/hr (no hours for Material) + $10 lump sum:10 = 252
        const grossTotal = Math.floor(200 + 20 + 22.22 + 0 + 10);
        const grossFromGrid = Math.floor(engine.gross[5][0][0][0]);
        expect(grossFromGrid).toBe(grossTotal);
        expect(Math.floor(item.grossTotal)).toBe(grossTotal);

        expect(engine.rows.length).toBe(6);
        expect(engine.rows[5].length).toBe(2);
        expect(Math.floor(engine.rows[5][1])).toBe(grossTotal);

        done();
      });
    });

    xit('calculate with a compounding subtotal', (done: DoneFn) => {
      // COVERAGE_ONLY

      expect(engine).toBeDefined();

      //put a condition on the margin markup (2nd markup) (for code coverage)
      const condition = {} as ConditionInfo;
      condition.dataType = DataType.Number;
      condition.fieldName = EstimateItem.nameof('total');
      condition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
      condition.value = 100; //this is less than item's total 200
      engine.markups[2].conditions = [condition];
      engine.markups[2].restrictToCostTypes['Labor']; //more coverage

      //the subtotal to insert
      const markup = new TotalsPageItem(eid, '6');
      markup.type = TotalsPageItemType.Subtotal;
      markup.rowType = TotalsPageRowItemType.Subtotal;
      markup.compoundingSubtotal = true;

      //insert a compounding subtotal after the 2nd markup. The 2nd markup is a 10% margin.
      engine.markups.splice(3, 0, markup);

      //add a tax markup
      const tax = new TotalsPageItem(eid, '7');
      tax.type = TotalsPageItemType.Markup;
      tax.rowType = TotalsPageRowItemType.Markup;
      tax.calcType = MarkupCalcType.Percent;
      tax.value = 10;
      tax.applyToOnlyTaxableItems = true;
      engine.markups.splice(6, 0, tax);

      //add a material percent markup
      const mat = new TotalsPageItem(eid, '8');
      mat.type = TotalsPageItemType.Markup;
      mat.rowType = TotalsPageRowItemType.Markup;
      mat.calcType = MarkupCalcType.Percent;
      mat.restrictToCostTypes = ['Material'];
      mat.value = 10;
      engine.markups.splice(7, 0, mat);

      //add a material margin markup
      const mat2 = new TotalsPageItem(eid, '9');
      mat2.type = TotalsPageItemType.Markup;
      mat2.rowType = TotalsPageRowItemType.Markup;
      mat2.calcType = MarkupCalcType.MarginPercent;
      mat2.restrictToCostTypes = ['Material'];
      mat2.value = 10;
      engine.markups.splice(8, 0, mat2);

      //add a material per hour markup
      const mat3 = new TotalsPageItem(eid, '10');
      mat3.type = TotalsPageItemType.Markup;
      mat3.rowType = TotalsPageRowItemType.Markup;
      mat3.calcType = MarkupCalcType.PerHour;
      mat3.restrictToCostTypes = ['Material'];
      mat3.value = 10;
      engine.markups.splice(8, 0, mat3);

      //add a material lump sum markup
      const mat4 = new TotalsPageItem(eid, '11');
      mat4.type = TotalsPageItemType.Markup;
      mat4.rowType = TotalsPageRowItemType.Markup;
      mat4.calcType = MarkupCalcType.LumpSum;
      mat4.restrictToCostTypes = ['Material'];
      mat4.value = 10;
      engine.markups.splice(8, 0, mat4);

      //add deleted item for coverage
      const delitem = new EstimateItem(eid, 'i2');
      delitem.isDeleted = true;
      engine.items.push(delitem);

      let fin = false;
      engine.done$.subscribe(() => {
        fin = true;
      });

      engine.start();

      expect(fin).toBe(false);

      setTimeout(() => {
        expect(fin).toBe(true);
        expect(engine.gross.length).toBe(12); //totals page items
        expect(engine.gross[11].length).toBe(2); //items
        expect(engine.gross[11][0].length).toBe(1); //costs of first item
        expect(engine.gross[11][0][0].length).toBe(1); //grand total slots

        const grossTotal = Math.floor(200 + 20 + 22.22 + 100 + 10); //should be this: net cost + 10% + 10% margin + $10 per hour + $10 lump sum

        let gross = Math.floor(engine.gross[11][0][0][0]); //check this
        expect(gross).toBe(grossTotal); //grand total number

        let item = engine.items[0];
        expect(Math.floor(item.grossTotal)).toBe(grossTotal); //and check this

        expect(engine.rows.length).toBe(12);
        expect(engine.rows[11].length).toBe(2);

        gross = Math.floor(engine.rows[11][1]); //and this
        expect(gross).toBe(grossTotal);

        engine.stop(); //coverage

        done();
      }, 200);
    });

    xit('calculate with percents after compounding subtotal', (done: DoneFn) => {
      expect(engine).toBeDefined();

      //change 3rd markup type from per hour to percent
      engine.markups[3].calcType = MarkupCalcType.Percent;

      //subtotal to insert
      const markup = new TotalsPageItem(eid, '6');
      markup.type = TotalsPageItemType.Subtotal;
      markup.rowType = TotalsPageRowItemType.Subtotal;
      markup.compoundingSubtotal = true;

      //insert a compounding subtotal after the 2nd markup. The 2nd markup is a 10% margin.
      engine.markups.splice(3, 0, markup);

      let fin = false;
      engine.done$.subscribe(() => {
        fin = true;
      });

      engine.start();

      expect(fin).toBe(false);

      setTimeout(() => {
        expect(fin).toBe(true);
        expect(engine.gross.length).toBe(7); //totals page items
        expect(engine.gross[6].length).toBe(1); //items
        expect(engine.gross[6][0].length).toBe(1); //costs of first item
        expect(engine.gross[6][0][0].length).toBe(1); //grand total slots

        const grossTotal = Math.floor((200 + 20 + 22.22) * 1.1 + 10); //should be this: (net cost + 10% + 10% margin) * 1.10 + $10 lump sum

        let gross = Math.floor(engine.gross[6][0][0][0]); //check this
        expect(gross).toBe(grossTotal); //grand total number

        let item = engine.items[0];
        expect(Math.floor(item.grossTotal)).toBe(grossTotal); //and check this

        expect(engine.rows.length).toBe(7);
        expect(engine.rows[6].length).toBe(2);

        gross = Math.floor(engine.rows[6][1]); //and this
        expect(gross).toBe(grossTotal);

        done();
      }, 200);
    });

    it('should apply bottom-line markup to grand total when applyToMarkupsAndTotals targets the grand total item', (done: DoneFn) => {
      //change 1st markup to bottom line (applied to grand total)
      engine.markups[1].applyToMarkupsAndTotals = ['5'];

      //change 3rd markup type from per hour to percent
      engine.markups[3].calcType = MarkupCalcType.Percent;

      //subtotal to insert
      const markup = new TotalsPageItem(eid, '6');
      markup.type = TotalsPageItemType.Subtotal;
      markup.rowType = TotalsPageRowItemType.Subtotal;
      markup.compoundingSubtotal = true;

      //insert a compounding subtotal after the 2nd markup. The 2nd markup is a 10% margin.
      engine.markups.splice(3, 0, markup);

      engine.done$.subscribe(() => {
        expect(engine.gross.length).toBe(7); // one entry per totals page item
        expect(engine.gross[6].length).toBe(1); // one item
        expect(engine.gross[6][0].length).toBe(1); // one cost type
        expect(engine.gross[6][0][0].length).toBe(1); // grand total slot

        const grossTotal = 285; // expected: calculated with bottom-line 10% markup applied to grand total
        const grossFromGrid = Math.floor(engine.gross[6][0][0][0]);
        expect(grossFromGrid).toBe(grossTotal);

        const item = engine.items[0];
        expect(Math.floor(item.grossTotal)).toBe(grossTotal);

        expect(engine.rows.length).toBe(7);
        expect(engine.rows[6].length).toBe(2);
        expect(Math.floor(engine.rows[6][1])).toBe(grossTotal);

        done();
      });

      engine.start();
    });
  });
});
