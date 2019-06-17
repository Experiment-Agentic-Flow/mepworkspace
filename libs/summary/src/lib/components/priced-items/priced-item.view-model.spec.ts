import { PricedItemViewModel } from "./priced-item.view-model";

describe('Priced Item View Model', () => {

  describe('addItem', ()=> {
    it('should assign the specific properties', () => {
      const subject = new PricedItemViewModel();
      const item = {
        system: 'Domestic hot water',
        material: 'Copper (Sweat)',
        materialImage: '',
        itemDescription: 'Reducer',
        itemType: 'Fitting',
        manufacturer: 'Elkhart',
        size: '1/4"',
        price: 1.5,
        laborFactor: 0.05,
        laborHours: 1,
        discountMultiplier: 0.5,
        netPrice: 4.02
      }
  
      subject.addItem(<any>item);
      expect(subject).toEqual(jasmine.objectContaining(item));
    });
  });

  describe('getItemIds', ()=> {
    it('should return a list of item ids that have been added to the model', ()=> {
      const subject = new PricedItemViewModel();
  
      subject.addItem(<any>{ id: '1' });
      subject.addItem(<any>{ id: '2' });

      expect(subject.getItemIds()).toEqual(['1','2']);
    });
  });

  it('should return the drawing name when all items are for the same drawing otherwise blank', () => {
    // Arrange
    const subject = new PricedItemViewModel();

    subject.addItem(<any>{ drawingName: 'drawing-a' });
    expect(subject.drawingName).toEqual('drawing-a');

    subject.addItem(<any>{ drawingName: 'drawing-b' });
    expect(subject.drawingName).toEqual('');
  });

  it('should return the system when all items are for the same drawing otherwise blank', () => {
    // Arrange
    const subject = new PricedItemViewModel();

    subject.addItem(<any>{ system: 'system-a' });
    expect(subject.system).toEqual('system-a');

    subject.addItem(<any>{ system: 'system-b' });
    expect(subject.system).toEqual('');
  });

  it('should provide an id that is a concatenation of the underlying item ids', () => {
    // Arrange
    const subject = new PricedItemViewModel();
    subject.addItem(<any>{ id: 1 })
    subject.addItem(<any>{ id: 2 });

    // Act
    const id = subject.id;

    // Assert
    expect(id).toEqual('1,2');
  });
  
  it('should calculate the price total by using the quantity of items rolled up', () => {
    const pricedItemA = <any>{ netPrice: 1, discountMultiplier: 1.000, quantity: 50 };
    const pricedItemB = <any>{ netPrice: 1, discountMultiplier: 1.000, quantity: 50 };
    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);

    expect(subject.totalPrice).toEqual(100);
  });

  it(`should calculate the price total using a net price value that has been rounded to 2dp`, () => {
    const pricedItemA = <any>{ netPrice: 29798.00673, quantity: 34 };
    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);

    expect(subject.totalPrice).toBe(1013132.34);
  });

  it('should calculate the labor total using the quantity of items rolled up', () => {
    const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10 };
    const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20 };

    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);
    expect(subject.totalLabor).toEqual(30);

  });

  describe('sortableSize', () => {
    const testData = [
    { value: '1/100', expected: 100 },
    { value: '1/2', expected: 5000 },
    { value: '3/4', expected: 7500 },
    { value: '3/4 x 1/2', expected: 7500.05 },
    { value: '3/4 x 1/2 x 1/2', expected: 7500.055 },
    { value: '3/4 x 1/2 x 4/6', expected: 7500.0567 },
    { value: '3/4 x 1/2 x 5/6', expected: 7500.0584 },
    { value: '1 x 1/4', expected: 10000.025 },
    { value: '1 x 1/4 x 1/4', expected: 10000.0275 },
    { value: '1 x 1/4 x 2/4', expected: 10000.03 },
    { value: '1 x 1/4 x 3/4', expected: 10000.0325 },
    { value: '1 x 1/3 x 1/2', expected: 10000.0384 },
    { value: '1 x 1/2', expected: 10000.05 },
    { value: '1 x 3/4', expected: 10000.075 },
    { value: '1 x 200', expected: 10020 },
    { value: '1 x 2000', expected: 10200 },
    { value: '1 - 1/2', expected: 15000 },
    { value: '1 - 1/2 x 1', expected: 15000.1 },
    { value: '1 - 1/2 x 1000', expected: 15100 },
    { value: '2 x 1- 1/4', expected: 20000.125 },
    { value: '2 x 1- 1/2', expected: 20000.15 },
    { value: '4', expected: 40000 },
    { value: '12junk', expected: 120000 },
    { value: '20 x 15 x 14', expected: 200001.6401 },
    { value: '20 x 15 x 14.5', expected: 200001.645 },
    { value: '20 x 15 x 15', expected: 200001.65 },
    { value: 'junk', expected: NaN }
    ];

    for(let i = 0; i < testData.length; i++) {
      const data = testData[i];

      it(`${data.value} = ${data.expected}`, () => {
        const item = new PricedItemViewModel();
        item.addItem(<any>{ size: data.value })

        const result = item.sortableSize;
        if(Number.isNaN(data.expected)) {
          expect(result).toBeNaN();
        }
        else {
          expect(result).toBe(data.expected);
        }
      });
    }
  });
});
