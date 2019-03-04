import { SummaryFacade } from "../../+state/summary.facade";
import { of } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PipingItemsComponent } from "./piping-items.component";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { PipingItemViewModel } from "../../models/piping-item.view-model";


describe('Piping items component', () => {

  beforeEach(async(() => {

    const summaryFacade = <any>{
      get pipingItems$() {
        return of();
      },
      updatePipingItemDiscountMultiplier(id, value) { },
      updatePipingItemNetPrice(id, value) { }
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

    const subject:PipingItemsComponent = TestBed.get(PipingItemsComponent);
    expect (subject).toBeTruthy();
  });

  it('should populate the datasource for the piping items grid on initialisation', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const pipingItems = [{ id: 'piping item 1' }];
    const summaryFacadeSpy = spyOnProperty(summaryFacade, 'pipingItems$').and.returnValue(of(pipingItems));

    const subject:PipingItemsComponent = TestBed.get(PipingItemsComponent);

    subject.ngOnInit();
    expect(summaryFacadeSpy).toHaveBeenCalled();
    subject.dataSource.store().totalCount({}).then(count => expect(count).toBe(pipingItems.length));
    expect(subject.dataSource.items()[0]).toEqual(new PipingItemViewModel(pipingItems[0]));

  });

  it('should call the facade to update the discount multiplier when the value is changed in the grid',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePipingItemDiscountMultiplier').and.callThrough();
    const subject: PipingItemsComponent = TestBed.get(PipingItemsComponent);

    const update = { discountMultiplier : 0.75 };
    subject.dataSourceUpdating('id', update );
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 0.75);
    
  })

  it('should call the facade to update the net price when the value is changed in the grid',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePipingItemNetPrice').and.callThrough();
    const subject: PipingItemsComponent = TestBed.get(PipingItemsComponent);

    subject.dataSourceUpdating('id', { netPrice: 0.75 });
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 0.75);
    
  })

});