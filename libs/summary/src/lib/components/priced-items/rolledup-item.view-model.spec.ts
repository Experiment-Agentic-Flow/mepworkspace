import { RolledUpItemViewModel } from "./rolledup-item.view-model";

describe('RolledUp View Model', () => {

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
});

// fit('should rollup items based on fitting id and size', () => {

  //   const summaryFacade = TestBed.get(SummaryFacade);
  //   const items = [
  //     { id: '1', drawing: 'd-1', fittingId: '1', size: '1/2', price: 0.5, laborHours: 2, quantity: 200 },
  //     { id: '2', drawing: 'd-1', fittingId: '1', size: '1/2', price: 0.5, laborHours: 2, quantity: 200 },
  //     { id: '3', drawing: 'd-1', fittingId: '1', size: '3/4', price: 1.5, laborHours: 3, quantity: 1 },
  //     { id: '4', drawing: 'd-2', fittingId: '2', size: '1/2', price: 5.0, laborHours: 6, quantity: 1 },
  //     { id: '5', drawing: 'd-2', fittingId: '1', size: '1/2', price: 0.5, laborHours: 2, quantity: 100 },
  //   ]
  //   spyOnProperty(summaryFacade, 'pricedItems$').and.returnValue(hot('a', { a: items }));

  //   const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
  //   subject.ngOnInit();

  //   const a = new RolledItemViewModel('11/2')
  //   a.items.push(<any>items[0], <any>items[1], <any>items[4]);
  //   const b = new RolledItemViewModel('13/4')
  //   b.items.push(<any>items[2]);
  //   const c = new RolledItemViewModel('21/2')
  //   c.items.push(<any>items[3]);

  //   const expected = [a,b,c]
  //   expect(subject.rolledItems$).toBeObservable(hot('a', { a: expected }));
  // });

