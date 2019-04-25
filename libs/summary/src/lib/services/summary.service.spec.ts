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

        expectObservable(subject.getSummary('2')).toBe('10ms (a|)', {
          a: {
            id: "2",
            pricedItems: [
              {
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
                discountMultiplier: 0.8,
                discountMultiplierManuallyChanged: false,
                netPrice: 2.0,
                netPriceManuallyChanged: false,
                laborHours: 1,
                laborHoursManuallyChanged: false,
                laborFactor: 1.0
              }
            ],
            quotedItems: [
              { id: '1', category: 'Quoted item catagory with a very very long description.', name: 'Some kind of job item.', quantity: 87 }
            ]
          }
        });
      });
    });
  })
});