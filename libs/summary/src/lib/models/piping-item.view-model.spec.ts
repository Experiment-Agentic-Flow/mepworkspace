import { PipingItem } from "./piping-item.model";
import { PipingItemViewModel } from "./piping-item.view-model";

describe('PipingItem view model',()=>{

  const pipingItem: PipingItem = {
    id: '1',
    system: 'Domestic hot water',
    material: 'Copper (Sweat)',
    materialImage: '',
    itemName: 'Reducer',
    itemType: 'Fitting',
    manufacturer: 'Elkhart',
    size: '1/4"',
    quantity: 10,
    quantityUnit: '',
    listPrice: 2.0,
    listPriceUnit: 'ea',
    quotedDiscount: 20,
    quotedNetPrice: 2,
    labor: 1,
    laborUnit: 'hr',
    laborAdjustment: 100
  }
  
  it('should populate the view model from the piping item', () => {

    const subject=new PipingItemViewModel(pipingItem);
    expect(subject).toEqual(jasmine.objectContaining(pipingItem));
    

  });

  it('should calculate the price total', () => {

    const subject = new PipingItemViewModel(pipingItem);
    const total=(pipingItem.listPrice * pipingItem.quantity) * ((100 - (pipingItem.quotedDiscount || 0))/100)
    expect(subject.priceTotal).toEqual(total);
  });

  it('should calculate the labor total', () => {
    const subject = new PipingItemViewModel(pipingItem);
    const total = pipingItem.quantity * pipingItem.labor;
    expect(subject.laborTotal).toEqual(total);

  });
});