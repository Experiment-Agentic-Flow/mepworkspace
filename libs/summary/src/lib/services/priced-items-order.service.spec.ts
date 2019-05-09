import { PricedItemsOrderService } from "./priced-items-order.service";

describe('Priced items ordering service', () => {
  
  it('getItemTypeOrder should return priced items ordering by item type', () => {

    const subject = new PricedItemsOrderService();
    const items = subject.getItemTypeOrder();
    expect(items.length).toBeGreaterThan(0);
    expect(Object.keys(items[0])).toEqual(['componentGroup', 'itemType']);
    
  });
    
});
