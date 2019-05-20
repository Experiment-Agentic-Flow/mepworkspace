import { PricedItem } from "./priced-item.model";
import { PricedItemViewModel } from "./priced-item.view-model";

describe('Priced Item view model', () => {

  const pricedItem: PricedItem = {
    id: '1',
    fittingId: 'fittingId',
    system: 'Domestic hot water',
    material: 'Copper (Sweat)',
    materialImage: '',
    itemDescription: 'Reducer',
    itemType: 'Fitting',
    subProductName: 'default',
    manufacturer: 'Elkhart',
    size: '1/4"',
    quantity: 10,
    quantityUnit: '',
    price: 2.0,
    priceUnit: 'ea',
    discountMultiplier: 1.0,
    discountMultiplierManuallyChanged: false,
    netPrice: 2.0,
    netPriceManuallyChanged: false,
    laborHours: 1,
    laborHoursManuallyChanged: false,
    laborFactor: 1.0,
    drawingName: 'drawing'
  }

  it('should populate the view model from the priced item', () => {
    const subject = new PricedItemViewModel(pricedItem);
    expect(subject).toEqual(jasmine.objectContaining(pricedItem));
  });

  it('should calculate the price total', () => {

    const subject = new PricedItemViewModel(pricedItem);
    const total = pricedItem.price * pricedItem.discountMultiplier * pricedItem.quantity;
    expect(subject.totalPrice).toEqual(total);
  });

  it('should calculate the labor total', () => {
    const subject = new PricedItemViewModel(pricedItem);
    const total = pricedItem.quantity * pricedItem.laborHours * pricedItem.laborFactor;
    expect(subject.totalLabor).toEqual(total);

  });
});