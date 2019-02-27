import { SummaryFacade } from "../../+state/summary.facade";
import { of } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PipingItemsComponent } from "./piping-items.component";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { PipingItemViewModel } from "../../models/piping-item.view-model";
import { UpdatePipingItem } from "../../+state/summary.actions";


describe('Piping items component', () => {

  beforeEach(async(() => {

    const summaryFacade = <any>{
      get pipingItems$() {
        return of();
      },
      updatePipingItem(id,field,value) { }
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

  it('should call the facade to update a piping item value when a value in the grid is changed', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePipingItem').and.callThrough();
    const subject: PipingItemsComponent = TestBed.get(PipingItemsComponent);

    subject.dataSourceUpdating('id', { quotedDiscount: 10 });
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 'quotedDiscount', 10);

    
    
  })

});