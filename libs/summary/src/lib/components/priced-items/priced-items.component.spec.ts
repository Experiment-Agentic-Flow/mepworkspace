import { SummaryFacade } from "../../+state/summary.facade";
import { of } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PricedItemsComponent } from "./priced-items.component";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { PricedItemViewModel } from "../../models/priced-item.view-model";
import { ApplyDiscountComponent } from "../apply-discount/apply-discount.component";
import { hot, getTestScheduler } from "jasmine-marbles";
import { Directive, Input } from "@angular/core";
import { UiCommonTestDoublesModule } from "@hcworkspace/ui-common";
import { PricedItem } from "../../models/priced-item.model";
import ArrayStore from 'devextreme/data/array_store';
import { ShareModule } from "@hcworkspace/share";

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

describe('Priced items component', () => {

  beforeEach(async(() => {

    const summaryFacade = <any>{
      get pricedItems$() {
        return of();
      },
      updatePricedItemDiscountMultiplier(id, value) { },
      updatePricedItemNetPrice(id, value) { },
      updatePricedItemLaborHours(id, value) { },
      updateSelectedPricedItems(ids) { }
    };

    TestBed.configureTestingModule({
      declarations: [
        PricedItemsComponent,
        ApplyDiscountComponent,
        RouterLinkTestDoubleDirective
      ],
      imports: [DevextremeTestDoublesModule, UiCommonTestDoublesModule, ShareModule],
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

  it('should call the facade to update the labor when the value is changed in the grid', () => {

    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
    const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);

    subject.dataSourceUpdating('id', {laborHours: 5.0 });
    expect(summaryFacadeSpy).toHaveBeenCalledWith('id', 5.0);

  });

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
  });

  describe('grid functions', ()=> {
    it('should format the price summary totals to two decimal places when the value is a whole number',()=> {

      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventData = { value: '100' }

      // Act
      const result = subject.formatPriceSummaryTotal(eventData);

      // Assert
      expect(result).toEqual("100.00");
    })

    it('should format the labour summary totals to two decimal places when the value is a whole number',()=> {

      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventData = { value: '100' }

      // Act
      const result = subject.formatLaborSummaryTotal(eventData);

      // Assert
      expect(result).toEqual("100.000");
    })

    it('should ONLY re-expand columns that were in an expanded state before the grid refreshed', ()=> {

      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventData = {
        component: {
          expandRow() {},
        }
      };

      const expandSpy = spyOn(eventData.component, 'expandRow');

      subject.onRowExpanding({ key: ['grouped-row-1']});
      subject.onRowExpanding({ key: ['grouped-row-1', 'grouped-row-2']});
      subject.onRowExpanding({ key: ['grouped-row-3']});
      subject.onRowCollapsing({ key: ['grouped-row-3']});

      // Act
      subject.onContentReady(eventData);

      // Assert
      expect(expandSpy).toHaveBeenCalledTimes(2);
      expect(expandSpy.calls.allArgs()).toEqual([
        [['grouped-row-1']],
        [['grouped-row-1', 'grouped-row-2']]
      ]);
    })
  });

  it('onSelectionChanged should call the facade to update the selected items ', () => {

    const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
    const summaryFacade = TestBed.get(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updateSelectedPricedItems').and.callFake((items) => { });

    const eventData = {
      selectedRowKeys: ['item-1', 'item-2']
    }

    subject.onSelectionChanged(eventData);

    expect(summaryFacadeSpy).toHaveBeenCalledWith(eventData.selectedRowKeys);
  });

  describe('totalLaborHours$', () => {
    it('should be an observable of the total labour hours for all priced items.', () => {
      const summaryFacade = TestBed.get(SummaryFacade);
      spyOnProperty(summaryFacade, 'pricedItems$').and.returnValue(hot('a', { a: [
        { laborHours: 1, laborFactor: 1, quantity: 1 },
        { laborHours: 4, laborFactor: 2, quantity: 3 },
        { laborHours: 6, laborFactor: 0.5, quantity: 1 },
        { laborHours: 13, laborFactor: 1, quantity: 5 },
      ] }));

      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      subject.ngOnInit();

      expect(subject.totalLaborHours$).toBeObservable(hot('a', { a: 93 }));
    });
  });

  describe('totalMaterialCost$', () => {
    it('should be an observable of the total cost for all priced items.', () => {
      const summaryFacade = TestBed.get(SummaryFacade);
      spyOnProperty(summaryFacade, 'pricedItems$').and.returnValue(hot('a', { a: [
        { netPrice: 234, quantity: 5 },
        { netPrice: 23, quantity: 12 },
        { netPrice: 789, quantity: 1 }
      ] }));

      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      subject.ngOnInit();

      expect(subject.totalMaterialCost$).toBeObservable(hot('a', { a: 2235 }));
    });
  });

  describe('dataSource$', () => {
    it('should be an observable returning a data source containing the pricedItems.', async () => {
      const summaryFacade = TestBed.get(SummaryFacade);
      const pricedItems = [<PricedItem>{ id: 'priced item 1' }];
      const summaryFacadeSpy = spyOnProperty(summaryFacade, 'pricedItems$').and.returnValue(hot('a', { a: pricedItems }));

      const subject:PricedItemsComponent = TestBed.get(PricedItemsComponent);

      subject.ngOnInit();

      expect(summaryFacadeSpy).toHaveBeenCalled();


      subject.dataSource$.subscribe(
        value => {
          expect((<any>value)._store._array).toEqual([new PricedItemViewModel(pricedItems[0])]);
          expect(value.key()).toEqual('id');
        },
        error => {
          fail(error);
        });

      getTestScheduler().flush();
    })
  });
});
