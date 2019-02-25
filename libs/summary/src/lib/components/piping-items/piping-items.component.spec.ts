import { SummaryFacade } from "../../+state/summary.facade";
import { of } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PipingItemsComponent } from "./piping-items.component";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";


describe('Piping items component', () => {

  let subject: PipingItemsComponent;

  beforeEach(async(() => {

    let summaryFacade = <any>{
      get pipingItems$() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      declarations: [
        PipingItemsComponent
      ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        PipingItemsComponent,
        { provide: SummaryFacade, useFactory: () => summaryFacade }
      ]
    }).compileComponents();
  }));


  it('should be created', () => {

    let subject:PipingItemsComponent = TestBed.get(PipingItemsComponent);
    expect (subject).toBeTruthy();
  });


  it('should set the datasource to the piping items observable on initialisation', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const pipingItems = ['piping item 1', 'piping item 2'];
    const summaryFacadeSpy = spyOnProperty(summaryFacade, 'pipingItems$').and.returnValue(of(pipingItems));

    let subject:PipingItemsComponent = TestBed.get(PipingItemsComponent);

    subject.ngOnInit();

    subject.dataSource.subscribe(data => {
      expect(summaryFacadeSpy).toHaveBeenCalled();
      expect(data).toEqual(pipingItems);
    });


  });
});