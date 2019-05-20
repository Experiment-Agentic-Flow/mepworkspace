import { RolledUpItemViewModel } from "./rolledup-item.view-model";

describe('RolledUp View Model', () => {

  it('should return all the item specific properties', () => {
    // Arrange
    const subject = new RolledUpItemViewModel(null, null, null);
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
      discountMultiplier: 0.5
    }

    subject.addItem(<any>item);
    expect(subject).toEqual(jasmine.objectContaining(item));
  });

  it('should return the drawing name when all items are for the same drawing otherwise blank', () => {
    // Arrange
    const subject = new RolledUpItemViewModel(null, null, null);

    subject.addItem(<any>{ drawingName: 'drawing-a' });
    expect(subject.drawingName).toEqual('drawing-a');

    subject.addItem(<any>{ drawingName: 'drawing-b' });
    expect(subject.drawingName).toEqual('');
  });

  it('should return the system when all items are for the same drawing otherwise blank', () => {
    // Arrange
    const subject = new RolledUpItemViewModel(null, null, null);

    subject.addItem(<any>{ system: 'system-a' });
    expect(subject.system).toEqual('system-a');

    subject.addItem(<any>{ system: 'system-b' });
    expect(subject.system).toEqual('');
  });

  it('should provide an id that is a concatenation of the underlying item ids', () => {
    // Arrange
    const subject = new RolledUpItemViewModel(null, null, null);
    subject.addItem(<any>{ id: 1 })
    subject.addItem(<any>{ id: 2 });

    // Act
    const id = subject.id;

    // Assert
    expect(id).toEqual('1,2');
  });

  it('should calculate the price total based using the sum quanity of items rolled up', () => {
    const pricedItemA = <any>{ price: 1, discountMultiplier: 1.000, quantity: 50 };
    const pricedItemB = <any>{ price: 1, discountMultiplier: 1.000, quantity: 50 };
    const subject = new RolledUpItemViewModel(null, null, null);
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);

    // qty = 100
    expect(subject.totalPrice).toEqual(100);
  });

  it('should calculate the labor total using the sum quanity of items rolled up', () => {
    const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10 };
    const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20 };

    const subject = new RolledUpItemViewModel(null, null, null);
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);
    expect(subject.totalLabor).toEqual(30);

  });

  it('should call the update the discount multiplier function for all items that have been rolled up when the discount multiplier is changed', () => {
    // Arrange
    const fake = { updateDiscount: (id, value) => { } }
    const updateSpy = spyOn(fake, 'updateDiscount').and.callThrough();
    const subject = new RolledUpItemViewModel(fake.updateDiscount, null, null);
    subject.addItem(<any>{ id: 1 })
    subject.addItem(<any>{ id: 2 });

    // Act
    subject.discountMultiplier = 0.75;

    // Assert
    expect(updateSpy.calls.argsFor(0)).toEqual([1, 0.75]);
    expect(updateSpy.calls.argsFor(1)).toEqual([2, 0.75]);
  });

  it('should call the update the net price function for all items that have been rolled up when the discount is changed', () => {
    // Arrange
    const fake = { updateNetPrice: (id, value) => { } }
    const updateSpy = spyOn(fake, 'updateNetPrice').and.callThrough();
    const subject = new RolledUpItemViewModel(null, fake.updateNetPrice, null);
    subject.addItem(<any>{ id: 1 })
    subject.addItem(<any>{ id: 2 });

    // Act
    subject.netPrice = 1.00;

    // Assert
    expect(updateSpy.calls.argsFor(0)).toEqual([1, 1.00]);
    expect(updateSpy.calls.argsFor(1)).toEqual([2, 1.00]);
  });

  it('should call the update the net price function for all items that have been rolled up when the total labor hours is changed', () => {
    // Arrange
    const fake = { updateLaborHours: (id, value) => { } }
    const updateSpy = spyOn(fake, 'updateLaborHours').and.callThrough();
    const subject = new RolledUpItemViewModel(null, null, fake.updateLaborHours);
    subject.addItem(<any>{ id: 1 })
    subject.addItem(<any>{ id: 2 });

    // Act
    subject.laborHours = 2.00;

    // Assert
    expect(updateSpy.calls.argsFor(0)).toEqual([1, 2.00]);
    expect(updateSpy.calls.argsFor(1)).toEqual([2, 2.00]);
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
        const item = new RolledUpItemViewModel(null, null, null);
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
