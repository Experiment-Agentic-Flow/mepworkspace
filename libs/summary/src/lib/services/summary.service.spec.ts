import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { PricedItem } from "../models/priced-item.model";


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

  describe('getPricedItems', () => {

    it('should return priced items data', () => {

      const subject: SummaryService = TestBed.get(SummaryService);

      subject.getPricedItems().subscribe((pricedItems: PricedItem[]) => {
        expect(pricedItems.length).toEqual(2);
      });

    });

  });
  
});