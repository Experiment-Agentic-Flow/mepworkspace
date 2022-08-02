import { TotalsPageItem, TotalsPageItemType } from './totalspageitem'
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

        const estimate = new Estimate('', '');
        EstimateDataSource.buildMockEstimate(estimate);

        const mockEda = <any>{
            addItem() {},
            updateItem () {},
            deleteItem () {}
        };
        const mockTrans = <any>{ translate(){return 'trans'}};

        let dto = new TotalsPageItemDto();
        dto.order = 1;

        let dto1 = new TotalsPageItemDto();
        dto1.order = 2;
        dto1.type = TotalsPageItemType.Subtotal;
        dto1.name = 'Net Costs';
        let dto2 = new TotalsPageItemDto();
        dto2.order = 3;
        dto2.type = TotalsPageItemType.Subtotal;
        dto2.name = 'Grand Total';

        TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1, dto2], [], mockEda, mockTrans);

        dto.order = dto1.order = dto2.order = 0;
        dto1.type = TotalsPageItemType.NetCosts;
        dto2.type = TotalsPageItemType.GrandTotal;
        TotalsPageItem.loadItemsIntoEstimate(estimate, [dto, dto1, dto2], [], mockEda, mockTrans);
    });
})