import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from './totalspageitem'
import { TotalsPageItemDto } from './totalspageitemdto';
import { Estimate } from "./Estimate";
import { EstimateDataSource } from "./EstimateDataSource";

describe('TotalsPageItem', () => {
    it('Coverage', () => {
        expect(TotalsPageItem.defaultRecord()).toBeDefined();
        TotalsPageItem.resetDefaults();
        expect(TotalsPageItem.defaultObject()).toBeDefined();
        
        let subject = new TotalsPageItem('eid', 'id');
        TotalsPageItem.resetDefaults();
        expect(subject.defaultObjectKeys()).toBeDefined();

        subject.type = TotalsPageItemType.GrandTotal;
        subject.clearCalculatedTotals([]);
    });

    describe('loadItemsIntoEstimate', () => {    
        it('should loadItemsIntoEstimate', () => {    
            const estimate = new Estimate('', '');
            EstimateDataSource.buildMockEstimate(estimate);

            const mockEda = <any>{
                addItem() {},
                updateItem () {},
                deleteItem () {}
            };
            const mockTrans = <any>{ translate(){return 'trans'}};

            let dto = new TotalsPageItemDto();
            dto.id = 'id1';
            dto.order = 1;
            dto.name = 'first';
            dto.type = TotalsPageItemType.Markup;

            let dto1 = new TotalsPageItemDto();
            dto1.id = 'id2';
            dto1.order = 2;
            dto1.type = TotalsPageItemType.Subtotal;
            dto1.name = 'second';
            let dto2 = new TotalsPageItemDto();
            dto2.id = 'id3';
            dto2.order = 3;
            dto2.type = TotalsPageItemType.Subtotal;
            dto2.name = 'third';

            let spyAdd = spyOn(mockEda, 'addItem');
            TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1, dto2], [], mockEda, mockTrans);

            expect(spyAdd).toHaveBeenCalledTimes(2);
            expect(estimate.totalsPageItems.length).toBe(5);

            estimate.totalsPageItems.clear();

            dto.order = dto1.order = dto2.order = 0;
            dto1.type = TotalsPageItemType.NetCosts;
            dto2.type = TotalsPageItemType.GrandTotal;
            TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1, dto2], [], mockEda, mockTrans);

            expect(spyAdd).toHaveBeenCalledTimes(2);
            expect(estimate.totalsPageItems.length).toBe(3);
        });
    });

    describe('sort', () => {        
        it('should sort', () => {
            let netCost = new TotalsPageItem('', 'nc', 'Net Costs', TotalsPageItemType.NetCosts);
            let grandTotal = new TotalsPageItem('', 'gt', 'Grand Total', TotalsPageItemType.GrandTotal);
            let item1 = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
            let item2 = new TotalsPageItem('', '2', 'item2', TotalsPageItemType.Spacer);

            item1.order = 3;
            item2.order = 100;
            let result = [item2, grandTotal, item1, netCost].sort((a,b) => TotalsPageItem.sort(a,b));

            expect(result[0].name).toBe('Net Costs');
            expect(result[1].name).toBe('item1');
            expect(result[2].name).toBe('item2');
            expect(result[3].name).toBe('Grand Total');
        });    
    });    
})