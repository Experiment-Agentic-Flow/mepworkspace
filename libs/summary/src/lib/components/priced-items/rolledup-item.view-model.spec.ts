import { RolledUpItemViewModel } from "./rolledup-item.view-model";

describe('RolledUp View Model', () => {

  describe('addItem', ()=> {
    it('should assign the rolled up specific properties', () => {
      const subject = new RolledUpItemViewModel();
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
      const subject = new RolledUpItemViewModel();
  
      subject.addItem(<any>{ id: '1' });
      subject.addItem(<any>{ id: '2' });

      expect(subject.getItemIds()).toEqual(['1','2']);
    });
  });

  it('should return the drawing name when all items are for the same drawing otherwise blank', () => {
    // Arrange
    const subject = new RolledUpItemViewModel();

    subject.addItem(<any>{ drawingName: 'drawing-a' });
    expect(subject.drawingName).toEqual('drawing-a');

    subject.addItem(<any>{ drawingName: 'drawing-b' });
    expect(subject.drawingName).toEqual('');
  });

  it('should return the system when all items are for the same drawing otherwise blank', () => {
    // Arrange
    const subject = new RolledUpItemViewModel();

    subject.addItem(<any>{ system: 'system-a' });
    expect(subject.system).toEqual('system-a');

    subject.addItem(<any>{ system: 'system-b' });
    expect(subject.system).toEqual('');
  });

  it('should provide an id that is a concatenation of the underlying item ids', () => {
    // Arrange
    const subject = new RolledUpItemViewModel();
    subject.addItem(<any>{ id: 1 })
    subject.addItem(<any>{ id: 2 });

    // Act
    const id = subject.id;

    // Assert
    expect(id).toEqual('1,2');
  });
  
  it('should calculate the price total by using the sum quanity of items rolled up', () => {
    const pricedItemA = <any>{ netPrice: 1, discountMultiplier: 1.000, quantity: 50 };
    const pricedItemB = <any>{ netPrice: 1, discountMultiplier: 1.000, quantity: 50 };
    const subject = new RolledUpItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);

    expect(subject.totalPrice).toEqual(100);
  });

  it(`should calculate the price total using a net price value that has been rounded to 2dp`, () => {
    const pricedItemA = <any>{ netPrice: 29798.00673, quantity: 34 };
    const subject = new RolledUpItemViewModel();
    subject.addItem(<any>pricedItemA);

    expect(subject.totalPrice).toBe(1013132.34);
  });

  it('should calculate the labor total using the sum quanity of items rolled up', () => {
    const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10 };
    const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20 };

    const subject = new RolledUpItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);
    expect(subject.totalLabor).toEqual(30);

  });

  describe('sortableSize', () => {
    const testData = [
      { value: '1', expected: 1 },
      { value: '1/4', expected: 1/4 },
      { value: '3/8', expected: 3/8 },
      { value: '1-1/2', expected: 1 + 1/2 },
      { value: '20x15x15', expected: 20 },
      { value: '1/4x1/4x1/4', expected: 1/4 },
      { value: '9/8', expected: 9/8 },
      { value: '1.5', expected: 1.5 },
      { value: '12junk', expected: 12 },
      { value: 'junk', expected: NaN }
    ];

    for(let i = 0; i < testData.length; i++) {
      const data = testData[i];

      it(`${data.value} = ${data.expected}`, () => {
        const item = new RolledUpItemViewModel();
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
