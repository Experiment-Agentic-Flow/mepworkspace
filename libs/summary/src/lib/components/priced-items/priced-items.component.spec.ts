import { SummaryFacade } from "../../+state/summary.facade";
import { of } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PricedItemsComponent } from "./priced-items.component";
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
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
    it('formatPriceSummaryTotal, should format the price summary totals to two decimal places when the value is a whole number',()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventData = { value: '100' }

      // Act
      const result = subject.formatPriceSummaryTotal(eventData);
  
      // Assert
      expect(result).toEqual("100.00");
    })

    it('formatLaborSummaryTotal, should format the labour summary totals to two decimal places when the value is a whole number',()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventData = { value: '100' }

      // Act
      const result = subject.formatLaborSummaryTotal(eventData);
  
      // Assert
      expect(result).toEqual("100.000");
    })

    it('onContentReady, should ONLY re-expand columns that were in an expanded state before the grid refreshed', ()=> {
 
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

    fit('toggleGroupRowSelection - should select all rows in the group when in a collapsed state', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventArgs = {  
        component: { 
          selectRows() {},
        },
        data: {
          collapsedItems: [{ id: '1' }, { id: '2' }]
        }
      };

      const selectRowsSpy = spyOn(eventArgs.component, 'selectRows');

      // Act
      subject.toggleGroupRowSelection(true, eventArgs);
  
      // Assert
      expect(selectRowsSpy).toHaveBeenCalledTimes(1);
      const result = selectRowsSpy.calls.argsFor(0)[0];
      expect(result).toEqual(['1', '2']);
    })

    fit('toggleGroupRowSelection - should de-select all rows in the group when in a collapsed state', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventArgs = {  
        component: { 
          deselectRows() {},
        },
        data: {
          collapsedItems: [{ id: '1' }, { id: '2' }]
        }
      };

      const deselectRowsSpy = spyOn(eventArgs.component, 'deselectRows');

      // Act
      subject.toggleGroupRowSelection(false, eventArgs);
  
      // Assert
      expect(deselectRowsSpy).toHaveBeenCalledTimes(1);
      const result = deselectRowsSpy.calls.argsFor(0)[0];
      expect(result).toEqual(['1', '2']);
    })

    fit('toggleGroupRowSelection - should select all rows in the group when in an expanded state', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventArgs = {  
        component: { 
          selectRows() {},
        },
        data: {
          items: [{ id: '1' }, { id: '2' }]
        }
      };

      const selectRowsSpy = spyOn(eventArgs.component, 'selectRows');

      // Act
      subject.toggleGroupRowSelection(true, eventArgs);
  
      // Assert
      expect(selectRowsSpy).toHaveBeenCalledTimes(1);
      const result = selectRowsSpy.calls.argsFor(0)[0];
      expect(result).toEqual(['1', '2']);
    })

    fit('toggleGroupRowSelection - should de-select all rows in the group when in an expanded state', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventArgs = {
        component: { 
          deselectRows() {},
        },
        data: {
          items: [{ id: '1' }, { id: '2' }]
        }
      };

      const deselectRowsSpy = spyOn(eventArgs.component, 'deselectRows');

      // Act
      subject.toggleGroupRowSelection(false, eventArgs);
  
      // Assert
      expect(deselectRowsSpy).toHaveBeenCalledTimes(1);
      const result = deselectRowsSpy.calls.argsFor(0)[0];
      expect(result).toEqual(['1', '2']);
    })
    
    fit('toggleGroupRowSelection - should ensure the selected state of other groups is not lost', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventArgs = {
        component: { 
          selectRows() {},
        },
        data: {
          items: [{ id: '1' }]
        }
      };

      const selectRowsSpy = spyOn(eventArgs.component, 'selectRows');

      // Act
      subject.toggleGroupRowSelection(true, eventArgs);
  
      // Assert
      expect(selectRowsSpy).toHaveBeenCalledTimes(1);
      const result = selectRowsSpy.calls.argsFor(0)[1];
      expect(result).toEqual(true);
    })

    fit('toggleGroupRowSelection - should update the selected state of the group', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      const eventArgs = {
        component: {
          selectRows() {},
          deselectRows() {},
        },
        data: { items: [] },
        value: 'group name'
      };

      // Act & Assert
      subject.toggleGroupRowSelection(true, eventArgs);
      expect(subject.isGroupSelected('group name')).toBeTruthy();

      subject.toggleGroupRowSelection(false, eventArgs);
      expect(subject.isGroupSelected('group name')).toBeFalsy();
    })

    fit('isGroupSelected - should ', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      expect(subject.isGroupSelected('group name')).toBeFalsy();
    })

    fit('isGroupSelected - should return a default value of false when a group has never been selected', ()=> {
 
      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      expect(subject.isGroupSelected('group name')).toBeFalsy();
    })

    fit('selectAll - should mark all groups as selected when selecting all items.', () => {

      // Arrange
      const eventArgs = { currentSelectedRowsKeys: ['1']  }
      
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      
      // Act
      subject.onSelectionChanged(eventArgs);


    })

    fit('selectAll - should mark all groups as unselected when deselecting all items.', () => {

      const eventArgs = { currentSelectedRowsKeys: []  }

      // Arrange
      const subject: PricedItemsComponent = TestBed.get(PricedItemsComponent);
      subject.onSelectionChanged(eventArgs)
    })
  });
});