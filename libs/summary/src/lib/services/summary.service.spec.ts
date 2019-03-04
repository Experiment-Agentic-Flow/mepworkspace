import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { PipingItem } from "../models/piping-item.model";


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
  
});