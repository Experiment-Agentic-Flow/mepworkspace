import { TestBed } from "@angular/core/testing";
import { SummaryService } from "./summary.service";
import { PipingItem } from "../models/piping-item.model";


describe ('Summary Services',()=>{

  beforeEach(() => {

    TestBed.configureTestingModule({
//      imports: [HttpClientTestingModule],
      providers: [
        SummaryService,
      ]
    });

//    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    //httpTestingController.verify();
  });

  
  it('should be created', () => {

    const subject = TestBed.get(SummaryService);
    expect(subject).toBeTruthy();

  });

  it('should return piping items data', () => {

    const subject:SummaryService = TestBed.get(SummaryService);
    
    subject.getPipingItems().subscribe((pipingItems: PipingItem[]) => {
      expect(pipingItems.length).toEqual(2);
    });

  });
});