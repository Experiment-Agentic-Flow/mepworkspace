import { TotalsPageRowItem, TotalsPageRowItemType, TotalsPageRowItemGroupRow } from './totalspagerowitem';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from "./totalspageitem";
import { Estimate } from "./Estimate";
import { EstimateDataSource } from "./EstimateDataSource";
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('TotalsPageRowItem', () => {
    describe('clone', () => {
        it('should clone', () => {
            let estimate = new Estimate('eid');
            let subject = new TotalsPageRowItem(estimate, 'id');
            subject.type = TotalsPageRowItemType.NetCosts;
            subject.totalsPageItem = new TotalsPageItem(estimate, 'id');
            subject.totalsPageItem.type = TotalsPageItemType.NetCosts;
            let clone = subject.clone();
            expect(clone.isNetCosts).toBeTruthy();
            expect(clone.totalsPageItem.isNetCosts).toBeTruthy();
            expect(clone.estimate).toBe(estimate);
        });
    });

    describe('toJSON', () => {
        it('should toJSON', () => {
            let estimate = new Estimate('eid');
            let subject = new TotalsPageRowItem(estimate, 'id');
            subject.type = TotalsPageRowItemType.NetCosts;
            subject.totalsPageItem = new TotalsPageItem(estimate, 'id');
            subject.totalsPageItem.type = TotalsPageItemType.NetCosts;
            let json = subject.toJSON();

            expect(json['type']).toBe(subject.type);
            expect(json['estimate']).toBeUndefined();
            expect(json['totalsPageItem']).toBeDefined();
            expect(json['totalsPageItem']['type']).toBe(subject.type);            
        });
    });    

    it('Coverage', () => {
      let subject = new TotalsPageRowItem('eid', 'id');

      subject.type = TotalsPageRowItemType.NetCosts;
      expect(subject.isNetCosts).toBeTruthy();
      subject.type = TotalsPageRowItemType.GrandTotal;
      expect(subject.isGrandTotal).toBeTruthy();

      subject.type = TotalsPageRowItemType.Markup;
      subject.calcType = MarkupCalcType.Percent;
      expect(subject.isPercentMarkup).toBeTruthy();
      subject.calcType = MarkupCalcType.PerHour;
      expect(subject.isPerHourMarkup).toBeTruthy();
      subject.calcType = MarkupCalcType.MarginPercent;
      expect(subject.isMarginPercentMarkup).toBeTruthy();

      TotalsPageRowItem.fieldChangeAllowed(undefined, 'name', ChangeMethod.CellEdit);
      ['percent', 'name', 'tag', 'none'].forEach(name => TotalsPageRowItem.fieldChangeAllowed(subject, name, ChangeMethod.CellEdit));
      expect(subject.id).toBe('id');

      TotalsPageRowItem.getFieldValue(undefined, 'name');
      TotalsPageRowItem.getFieldValue(subject, 'name');
      TotalsPageRowItem.setFieldValueTo(subject, 'name', 'new name');

      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);

      const item = new TotalsPageItem(estimate, '1');
      estimate.totalsPageItems.add(item);

      item.type = TotalsPageItemType.Subtotal;
      expect(TotalsPageRowItem.generateFromEstimate(estimate, false)).toBeDefined();

      item.type = TotalsPageItemType.Markup;
      item.calcType = MarkupCalcType.Percent;
      expect(TotalsPageRowItem.generateFromEstimate(estimate, false)).toBeDefined();

      item.active = false;
      expect(TotalsPageRowItem.generateFromEstimate(estimate, false)).toBeDefined();
      expect(TotalsPageRowItem.generateFromEstimate(estimate, true)).toBeDefined();
      expect(TotalsPageRowItemGroupRow.factory(true, estimate, undefined)).toBeDefined();

      let totalsPageRowItem = new TotalsPageRowItem('', '');
      TotalsPageRowItem.fieldChangeAllowed(undefined, 'name', ChangeMethod.CellEdit);
      ['percent', 'name', 'tag', 'none'].forEach(name => TotalsPageRowItem.fieldChangeAllowed(totalsPageRowItem, name, ChangeMethod.CellEdit));
      expect(totalsPageRowItem.id).toBe('');
    });
});