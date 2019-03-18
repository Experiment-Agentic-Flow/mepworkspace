import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { TestScheduler } from "rxjs/testing";

const scheduler = new TestScheduler((actual, expected) => {
  // asserting the two objects are equal
  // e.g. using chai.
  expect(actual).toEqual(expected);
});

describe('Summary Services', () => {

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        SummaryService,
      ]
    });

  });

  it('should be created', () => {

    const subject = TestBed.get(SummaryService);
    expect(subject).toBeTruthy();

  });

  describe('getSummary', () => {
    it('should return summary data', () => {
      scheduler.run(({ expectObservable, cold }) => {
        const subject: SummaryService = TestBed.get(SummaryService);

        expectObservable(subject.getSummary('1')).toBe('10ms (a|)', {
          a: {
            id: "1",
            pricedItems: [
              {
                id: '1',
                system: 'Domestic hot water',
                material: 'Copper (Sweat)',
                materialImage: '',
                itemDescription: 'Reducer khgvjklhg klhghklg klhgjklgh ghklj hklghykl4 gklgh kgyjhig jkfg jkf jkgf jkgf jkgf jkf jkgf j fguj f jkf jkf jkg gfjkgf',
                itemType: 'Fitting',
                manufacturer: 'Elkhart',
                size: '1/4"',
                quantity: 10,
                quantityUnit: '',
                price: 2.0,
                priceUnit: 'ea',
                discountMultiplier: 0.8,
                netPrice: 2.0,
                laborHours: 1,
                laborFactor: 1.0
              },
              {
                id: '2',
                system: 'Chilled water',
                material: 'Cast Iron (Weld)',
                materialImage: '',
                itemDescription: 'Pipe',
                itemType: 'Pipe',
                manufacturer: 'Mueller',
                size: '1/2"',
                quantity: 10,
                quantityUnit: 'ft',
                price: 2.0,
                priceUnit: "ft",
                discountMultiplier: 0.5,
                netPrice: 2.0,
                laborHours: .5,
                laborFactor: 1.0
              }
            ],
            quotedItems: [
              { id: '1', category: 'Quoted item catagory with a very very long description.', name: 'Some kind of job item.', quantity: 87 },
              { id: '2', category: 'Quoted item', name: 'Another quoted item', quantity: 23 },
              { id: '3', category: 'Equipment', name: 'Another quoted item with a very very very very very long description', quantity: 7 },
              { id: '4', category: 'Equipment', name: 'Another quoted item', quantity: 1 },
              { id: '5', category: 'Equipment', name: 'Another quoted item', quantity: 1 },
              { id: '6', category: 'Miscellaneous', name: 'Another quoted item', quantity: 1 },
              { id: '7', category: 'Miscellaneous', name: 'Another quoted item', quantity: 1 },
              { id: '8', category: 'Miscellaneous', name: 'Another quoted item', quantity: 2 },
              { id: '9', category: 'Miscellaneous', name: 'Another quoted item', quantity: 3 }  
            ]
          }
        });
      });
    });
  })
});