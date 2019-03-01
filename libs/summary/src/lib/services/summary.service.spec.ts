import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { PipingItem } from "../models/piping-item.model";
import { cold } from "jasmine-marbles";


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

  describe('getPipingItems', () => {

    it('should return piping items data', () => {

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.getPipingItems().subscribe((pipingItems: PipingItem[]) => {
        expect(pipingItems.length).toEqual(2);
      });

    });

  });

  describe('getSummary', () => {
    it('should return summary data', () => {
      const subject: SummaryService = TestBed.get(SummaryService);

      expect(subject.getSummary()).toBeObservable(cold('(a|)', {
        a: {
          pipingItems: [
            {
              id: '123',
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
              quotedDiscount: 100,
              quotedNetPrice: 2,
              labor: 1,
              laborUnit: 'hr',
              laborAdjustment: 100,
              priceTotal: 20.0,
              laborTotal: 10
            },
            {
              id: '123',
              system: 'Chilled water',
              material: 'Cast Iron (Weld)',
              materialImage: '',
              itemName: 'Pipe',
              itemType: 'Pipe',
              manufacturer: 'Mueller',
              size: '1/2"',
              quantity: 10,
              quantityUnit: 'ft',
              listPrice: 2.0,
              listPriceUnit: "ft",
              quotedDiscount: 100,
              quotedNetPrice: 2,
              labor: .5,
              laborUnit: 'hr',
              laborAdjustment: 100,
              priceTotal: 20.0,
              laborTotal: 10
            }
          ],
          jobItems: [
            { id: '1', category: 'Job Item', name: 'Some kind of job item.', quantity: 87 },
            { id: '2', category: 'Job Item', name: 'Another job item', quantity: 23 },
            { id: '3', category: 'Equipment', name: 'Another job item', quantity: 7 },
            { id: '4', category: 'Equipment', name: 'Another job item', quantity: 1 },
            { id: '5', category: 'Equipment', name: 'Another job item', quantity: 1 },
            { id: '6', category: 'Miscellaneous', name: 'Another job item', quantity: 1 },
            { id: '7', category: 'Miscellaneous', name: 'Another job item', quantity: 1 },
            { id: '8', category: 'Miscellaneous', name: 'Another job item', quantity: 2 },
            { id: '9', category: 'Miscellaneous', name: 'Another job item', quantity: 3 }
          ]
        }
      }));
    });
  })
});