import { SummaryFacade } from "../../+state/summary.facade";
import { of } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PricedItemsComponent } from "./priced-items.component";
import { DevextremeTestDoublesModule, DxoExportTestDoubleComponent } from "@hcworkspace/devextreme-test-doubles";
import { PricedItemViewModel } from "../../models/priced-item.view-model";

describe('Priced items component', () => {

  beforeEach(async(() => {

    const summaryFacade = <any>{
      get pricedItems$() {
        return of();
      },
      updatePricedItemDiscountMultiplier(id, value) { },
      updatePricedItemNetPrice(id, value) { },
      updatePricedItemLaborHours(id, value) { }
    };

    TestBed.configureTestingModule({
      declarations: [
        PricedItemsComponent
      ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        PricedItemsComponent,
        { provide: SummaryFacade, useFactory: () => summaryFacade }
      ]
    }).compileComponents();
  }));


  it('should be created', () => {

    const subject:PricedItemsComponent = TestBed.get(PricedItemsComponent);
    expect (subject).toBeTruthy();
  });

  it('should populate the datasource for the priced items grid on initialisation', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const pricedItems = [{ id: 'priced item 1' }];
    const summaryFacadeSpy = spyOnProperty(summaryFacade, 'pricedItems$').and.returnValue(of(pricedItems));

    const subject:PricedItemsComponent = TestBed.get(PricedItemsComponent);

    subject.ngOnInit();
    expect(summaryFacadeSpy).toHaveBeenCalled();
    subject.dataSource.store().totalCount({}).then(count => expect(count).toBe(pricedItems.length));
    expect(subject.dataSource.items()[0]).toEqual(new PricedItemViewModel(pricedItems[0]));

  });

  it('should call the facade to update the discount multiplier when the value is changed in the grid',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemDiscountMultiplier').and.callThrough();
    const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);

    const update = { discountMultiplier : 0.75 };
    subject.dataSourceUpdating('id', update );
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 0.75);
    
  })

  it('should call the facade to update the net price when the value is changed in the grid',()=>{

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemNetPrice').and.callThrough();
    const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);

    subject.dataSourceUpdating('id', { netPrice: 0.75 });
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 0.75);
    
  })

  describe('export data', ()=> {
    it('should show the unit column when export is starting',()=>{

      // Arrange
     const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
     const eventData = {  
       component: { 
         beginUpdate() {}, 
         columnOption() {},  
       } 
     }
     const optionsSpy = spyOn(eventData.component, 'columnOption');
     
      // Act
     subject.onExporting(eventData);
 
     // Asert
     expect(optionsSpy).toHaveBeenCalledWith("priceUnit", "visible", true)
   })
 
   it('should hide the unit column when export has finished',()=> {
 
     // Arrange
     const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
     const eventData = {  
       component: { 
         endUpdate() {}, 
         columnOption() {},  
       } 
     }
     const optionsSpy = spyOn(eventData.component, 'columnOption');
 
     // Act
     subject.onExported(eventData);
 
     // Assert
     expect(optionsSpy).toHaveBeenCalledWith("priceUnit", "visible", false)
   })
  })  

  it('should call the facade to update the labor when the value is changed in the grid', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
    const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);

    subject.dataSourceUpdating('id', {laborHours: 5.0 });
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 5.0);

  });
});