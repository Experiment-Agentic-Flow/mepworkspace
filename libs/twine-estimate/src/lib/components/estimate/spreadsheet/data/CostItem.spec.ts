import { CostItem, AdjustmentMethod } from './CostItem';
import { EstimateItem } from './EstimateItem';

describe('CostItem', () => {
    let subject: CostItem;

    it('should create', () => {
        subject = new CostItem('est-id', 'item-id');
        expect(subject).toBeDefined();
    });

    //it('promoteJSONRec', () => {
    //  subject = CostItem.promoteJSONRec({ id: 'test-id'}, undefined);
    //  expect(subject).toBeDefined();
    //});

    it('defaultRecord', () => {
        subject = CostItem.defaultRecord();
        expect(subject).toBeDefined();
    });

  
    it('to dto', () => {
        subject = new CostItem('est-id', 'item-id');
        subject.conversion = 88;
        let dto = subject.toDto();
        
        let dtoExpected: number = dto[CostItem.nameof("conversion")];
        expect(subject.conversion).toEqual(dtoExpected);
    });


    it('from dto replace', () => {
        subject = new CostItem('est-id', 'item-id');
    
        let dto = subject.toDto();
        
        subject.conversion = 88;
        dto[CostItem.nameof("conversion")] = 22;

        subject.fromDto(dto, false);
        expect(subject.conversion).toEqual(22);

    });


    it('from dto undefined', () => {
        subject = new CostItem('est-id', 'item-id');
    
        let dto = subject.toDto();
        
        subject.conversion = 88;
        dto[CostItem.nameof("conversion")] = undefined;
        subject.fromDto(dto, false);
        expect(subject.conversion).toEqual(0);
    });


    it('from dto undefined sparse', () => {
        subject = new CostItem('est-id', 'item-id');
    
        let dto = subject.toDto();
        
        subject.conversion = 88;
        dto[CostItem.nameof("conversion")] = undefined;
        subject.fromDto(dto, true);
        expect(subject.conversion).toEqual(88);
    

    });
  



    it('recalcFromTakeoffQuantity', () => {
        subject = CostItem.defaultRecord();
        subject.unitCost = 2;
        subject.recalcFromTakeoffQuantity(1, false);
        expect(subject.total).toBe(2);
    });

    it('calculateAdjustedFromBase', () => {
        subject = CostItem.defaultRecord();

        // Just use all methods to inc. branches
        // TODO: Better way
        expect(CostItem.calculateAdjustedFromBase(100, 5, AdjustmentMethod.Multiply) > 0).toBeTruthy();
        expect(CostItem.calculateAdjustedFromBase(100, 5, AdjustmentMethod.MarkupPercent) > 0).toBeTruthy();
        expect(CostItem.calculateAdjustedFromBase(100, 5, AdjustmentMethod.MarkupAmount) > 0).toBeTruthy();
        expect(CostItem.calculateAdjustedFromBase(100, 5, AdjustmentMethod.DiscountPercent) > 0).toBeTruthy();
        expect(CostItem.calculateAdjustedFromBase(100, 5, AdjustmentMethod.DiscountAmount) > 0).toBeTruthy();
        expect(CostItem.calculateAdjustedFromBase(100, 5, AdjustmentMethod.MarginPercent) > 0).toBeTruthy();
    });

    it('calculateBaseFromAdjusted', () => {
        subject = CostItem.defaultRecord();

        // Just use all methods to inc. branches
        // TODO: Better way
        expect(CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.Multiply) > 0).toBeTruthy();
        expect(CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.MarkupPercent) > 0).toBeTruthy();
        expect(CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.MarkupAmount) > 0).toBeTruthy();
        expect(CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.DiscountPercent) > 0).toBeTruthy();
        expect(CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.DiscountAmount) > 0).toBeTruthy();
        expect(CostItem.calculateBaseFromAdjusted(100, 5, AdjustmentMethod.MarginPercent) > 0).toBeTruthy();
    });

    // It has MANY switch cases
    it('recalcCostItemValueChange', () => {
        subject = CostItem.defaultRecord();

        const ei = new EstimateItem('est-id', 'item-id');
        // Right method param?  Actually. teh method is currently unused, but in the future it could be
        // "CellEdit" or "FillDown" of "Paste", etc.
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('rate'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('rateAdjusted'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversion'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('conversionAdjusted'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustment'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('costAdjustmentMethod'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantity'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjusted'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjustment'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('quantityAdjustmentMethod'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('total'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('totalAdjusted'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('unitCost'), 'test')).toBeTruthy();
        // expect(subject.recalcCostItemValueChange(ei, CostItem.nameof('unitCostAdjusted'), 'test')).toBeTruthy();
    });
});