import { PipingItem } from "./piping-item.model";
import { PipingItemViewModel } from "./piping-item.view-model";

describe('PipingItem view model',()=>{

  const pipingItem: PipingItem = {
    id: '1',
    system: 'Domestic hot water',
    material: 'Copper (Sweat)',
    materialImage: '',
    itemDescription: 'Reducer',
    itemType: 'Fitting',
    manufacturer: 'Elkhart',
    size: '1/4"',
    quantity: 10,
    quantityUnit: '',
    price: 2.0,
    priceUnit: 'ea',
    discountMultiplier: 1.0,
    netPrice: 2.0,
    labor: 1,
    laborFactor: 1.0
  }
  
  it('should populate the view model from the piping item', () => {

    const subject=new PipingItemViewModel(pipingItem);
    expect(subject).toEqual(jasmine.objectContaining(pipingItem));

  });

  it('should calculate the price total', () => {

    const subject = new PipingItemViewModel(pipingItem);
    const total=pipingItem.price * pipingItem.discountMultiplier * pipingItem.quantity;
    expect(subject.totalPrice).toEqual(total);
  });

  it('should calculate the labor total', () => {
    const subject = new PipingItemViewModel(pipingItem);
    const total = pipingItem.quantity * pipingItem.labor * pipingItem.laborFactor;
    expect(subject.totalLabor).toEqual(total);

  });
});