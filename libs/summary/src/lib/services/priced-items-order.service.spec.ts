import { PricedItemsOrderService } from "./priced-items-order.service";

describe('Priced items ordering service', () => {
  it('getItemTypeByIndex should return the item type for the specified index', () => {
    const subject = new PricedItemsOrderService();
    const item1 = subject.getItemTypeByIndex(3);

    expect(item1).toEqual({ subProductName: 'default', itemType: 'Sweep' });
  });

  it('getItemTypeIndex should return the index for an item type if it exists', () => {
    const subject = new PricedItemsOrderService();

    expect(subject.getItemTypeIndex('Bushing')).toEqual(8);
  });

  it('getItemTypeIndex should return -1 for an item type if it does NOT exist', () => {
    const subject = new PricedItemsOrderService();

    expect(subject.getItemTypeIndex('Missing Item')).toEqual(-1);
  });

  describe('compareItemTypes', () => {
    it('should compare items and return 0 if both items are the same', () => {
      const subject = new PricedItemsOrderService();
      const item1 = subject.getItemTypeByIndex(1);
      const item2 = subject.getItemTypeByIndex(1);

      expect(subject.compareItemTypes(item1, item2)).toEqual(0);
    });

    it('should compare items and return -1 if item 1 should come before item 2 if both values have the same sub product name', () => {
      const subject = new PricedItemsOrderService();
      const item1 = subject.getItemTypeByIndex(1);
      const item2 = subject.getItemTypeByIndex(10);

      expect(subject.compareItemTypes(item1, item2)).toEqual(-1);
    });

    it('should compare items and return 1 if item 1 should come after item 2 if both values have the same sub product name', () => {
      const subject = new PricedItemsOrderService();
      const item1 = subject.getItemTypeByIndex(10);
      const item2 = subject.getItemTypeByIndex(1);

      expect(subject.compareItemTypes(item1, item2)).toEqual(1);
    });

    it('should compare when item 1 does not exist', () => {
      const subject = new PricedItemsOrderService();
      const item1 = 'not found';
      const item2 = subject.getItemTypeByIndex(1);

      expect(subject.compareItemTypes(<any>item1, item2)).toEqual(-1);
    });

    it('should compare when item 2 does not exist', () => {
      const subject = new PricedItemsOrderService();
      const item1 = subject.getItemTypeByIndex(10);
      const item2 = 'not found';

      expect(subject.compareItemTypes(item1, <any>item2)).toEqual(1);
    });
  });
});
