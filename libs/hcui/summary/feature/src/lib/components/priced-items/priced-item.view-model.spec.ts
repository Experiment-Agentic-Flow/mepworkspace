import { VendorQuote } from "@hcworkspace/hcui/summary/data-access";
import { PricedItemViewModel, round, calculateTotalPrice, calculateTotalLaborHours } from "./priced-item.view-model";

describe('Priced Item View Model', () => {

  describe('addItem', () => {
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

  describe('getItemIds', () => {
    it('should return a list of item ids that have been added to the model', () => {
      const subject = new PricedItemViewModel();

      subject.addItem(<any>{ id: '1' });
      subject.addItem(<any>{ id: '2' });

      expect(subject.getItemIds()).toEqual(['1', '2']);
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
    const vqViewModel = new Array<VendorQuote>();
    const pricedItemA = <any>{ netPrice: 1, discountMultiplier: 1.000, quantity: 50, vendorQuotes: vqViewModel };
    const pricedItemB = <any>{ netPrice: 1, discountMultiplier: 1.000, quantity: 50, vendorQuotes: vqViewModel };
    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);

    expect(subject.totalPrice).toEqual(100);
  });

  it('should calculate the price total using a net price value that has been rounded to 2 dp', () => {
    const vqViewModel = new Array<VendorQuote>();
    const pricedItemA = <any>{ netPrice: 29798.00673, quantity: 34, vendorQuotes: vqViewModel };
    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);

    expect(subject.totalPrice).toBe(1013132.23);
  });

  it('should calculate the labor total using the quantity of items rolled up', () => {
    const vqViewModel = new Array<VendorQuote>();
    const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10, vendorQuotes: vqViewModel };
    const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20, vendorQuotes: vqViewModel };

    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);
    expect(subject.totalLabor).toEqual(30);
  });

  it('should calculate the labor total for Luckins items using the quantity of items rolled up', () => {
    const vqViewModel = new Array<VendorQuote>();
    const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10, vendorQuotes: vqViewModel, catalog: 'Luckins' };
    const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20, vendorQuotes: vqViewModel, catalog: 'Luckins' };

    const subject = new PricedItemViewModel();
    subject.addItem(<any>pricedItemA);
    subject.addItem(<any>pricedItemB);
    expect(subject.totalLabor).toEqual(30);
  });

  describe('sortableSize', () => {
    const testData = [
      { value: '1/100', expected: '000000.010000x000000.000000x000000.000000' },
      { value: '1/2', expected: '000000.500000x000000.000000x000000.000000' },
      { value: '3/4', expected: '000000.750000x000000.000000x000000.000000' },
      { value: '3/4 x 1/2', expected: '000000.750000x000000.500000x000000.000000' },
      { value: '3/4 x 1/2 x 1/2', expected: '000000.750000x000000.500000x000000.500000' },
      { value: '3/4 x 1/2 x 4/6', expected: '000000.750000x000000.500000x000000.666667' },
      { value: '3/4 x 1/2 x 5/6', expected: '000000.750000x000000.500000x000000.833333' },
      { value: '1 x 1/4', expected: '000001.000000x000000.250000x000000.000000' },
      { value: '1 x 1/4 x 1/4', expected: '000001.000000x000000.250000x000000.250000' },
      { value: '1 x 1/4 x 2/4', expected: '000001.000000x000000.250000x000000.500000' },
      { value: '1 x 1/4 x 3/4', expected: '000001.000000x000000.250000x000000.750000' },
      { value: '1 x 1/3 x 1/2', expected: '000001.000000x000000.333333x000000.500000' },
      { value: '1 x 1/2', expected: '000001.000000x000000.500000x000000.000000' },
      { value: '1 x 3/4', expected: '000001.000000x000000.750000x000000.000000' },
      { value: '1 x 200', expected: '000001.000000x000200.000000x000000.000000' },
      { value: '1 x 2000', expected: '000001.000000x002000.000000x000000.000000' },
      { value: '1 - 1/2', expected: '000001.500000x000000.000000x000000.000000' },
      { value: '1 - 1/2 x 1', expected: '000001.500000x000001.000000x000000.000000' },
      { value: '1 - 1/2 x 1000', expected: '000001.500000x001000.000000x000000.000000' },
      { value: '2 x 1- 1/4', expected: '000002.000000x000001.250000x000000.000000' },
      { value: '2 x 1- 1/2', expected: '000002.000000x000001.500000x000000.000000' },
      { value: '4', expected: '000004.000000x000000.000000x000000.000000' },
      { value: '12junk', expected: '000012.000000x000000.000000x000000.000000' },
      { value: '20 x 15 x 14', expected: '000020.000000x000015.000000x000014.000000' },
      { value: '20 x 15 x 14.5', expected: '000020.000000x000015.000000x000014.500000' },
      { value: '20 x 15 x 15', expected: '000020.000000x000015.000000x000015.000000' },
      { value: 'junk', expected: '000000.000000x000000.000000x000000.000000' }
    ];

    for (let i = 0; i < testData.length; i++) {
      const data = testData[i];

      it(`${data.value} = ${data.expected}`, () => {
        const item = new PricedItemViewModel();
        item.addItem(<any>{ size: data.value })

        const result = item.sortableSize;
        expect(result).toBe(data.expected);
      });
    }
  });

  describe('round', () => {
    const testData = [
      { value: 8.88, expected: 8.88 },
      { value: 1.005, expected: 1.01 },
      { value: 1000.005, expected: 1000.01 }
    ];

    for (let i = 0; i < testData.length; i++) {
      it(`should round ${testData[i].value} to ${testData[i].expected}`, () => {
        const result = round(testData[i].value, 2);
        expect(result).toBe(testData[i].expected);
      });
    }
  });

  describe('quantity', () => {
    it('should calculate the correct quantity when vendor quotes exist', () => {
      const vqViewModel = new Array<VendorQuote>();
      vqViewModel.length = 1;
      const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10, vendorQuotes: vqViewModel };
      const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20, vendorQuotes: vqViewModel };

      const subject = new PricedItemViewModel();
      subject.addItem(<any>pricedItemA);
      subject.addItem(<any>pricedItemB);
      expect(subject.quantity).toEqual(10);
    });

    it('should calculate the correct quantity when no vendor quotes exist', () => {
      const vqViewModel = new Array<VendorQuote>();
      vqViewModel.length = 0;
      const pricedItemA = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 10 };
      const pricedItemB = <any>{ laborHours: 1, laborFactor: 1.000, quantity: 20 };

      const subject = new PricedItemViewModel();
      subject.addItem(<any>pricedItemA);
      subject.addItem(<any>pricedItemB);
      expect(subject.quantity).toEqual(30);
    });
  });

  describe('Calculate Totals', () => {
    it('calculateTotalPrice() should calc with quantity and price', () => {
      const result = calculateTotalPrice(555, 9.435, 0);
      expect(result).toEqual(5236.43);
    });

    it('calculateTotalPrice() should calc with quantity, price and integer pricePerUnit', () => {
      const result = calculateTotalPrice(42, 4.2, 100);
      expect(result).toEqual(1.76);
    });

    it('calculateTotalPrice() should calc with quantity, price and fractional pricePerUnit', () => {
      const result = calculateTotalPrice(42, 4.2, 1.5);
      expect(result).toEqual(117.6);
    });

    it('calculateTotalLaborHours() should calc with laborHours, laborFactor and quantity', () => {
      const result = calculateTotalLaborHours(42, 10, 10, 0);
      expect(result).toEqual(4200);
    });

    it('calculateTotalLaborHours() should calc with laborHours, laborFactor, quantity, and integer pricePerUnit', () => {
      const result = calculateTotalLaborHours(42, 10, 10, 100);
      expect(result).toEqual(42);
    });

    it('calculateTotalLaborHours() should calc with laborHours, laborFactor, quantity, and fractional pricePerUnit', () => {
      const result = calculateTotalLaborHours(42, 10, 10, 1.5);
      expect(result).toEqual(2800);
    });

    it('calculateTotalLaborHours() should calc for Luckins with laborHours, laborFactor and quantity', () => {
      const result = calculateTotalLaborHours(42, 10, 10, 0, 'Luckins');
      expect(result).toEqual(4200);
    });

    it('calculateTotalLaborHours() should calc for Luckins with laborHours, laborFactor, quantity, and integer pricePerUnit', () => {
      const result = calculateTotalLaborHours(42, 10, 10, 100, 'Luckins');
      expect(result).toEqual(4200);
    });

    it('calculateTotalLaborHours() should calc for Luckins with laborHours, laborFactor, quantity, and fractional pricePerUnit', () => {
      const result = calculateTotalLaborHours(42, 10, 10, 1.5, 'luckins');
      expect(result).toEqual(4200);
    });
  });

});
