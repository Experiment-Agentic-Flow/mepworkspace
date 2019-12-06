import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { GetabComponent } from './getab.component';
import { CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('GetabComponent', () => {
  let component: GetabComponent;
  let fixture: ComponentFixture<GetabComponent>;
  const licenseFacadeStub = <any> {
    get isUkLicenseFlag$() {
      return of(true);
    }
  }

  beforeEach(async(() => {
    const closeoutFacade = <any>{
      get generalExpense$() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      declarations: [GetabComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        GetabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GetabComponent);
    component = fixture.componentInstance;
    component.payloadModel = <any>{};
    component.dataGrid = <any> {
      instance: {
        columnOption: jasmine.createSpy('columnOption')
      }
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should allow integers on keyPress', () => {
    const subject: GetabComponent = TestBed.get(GetabComponent);
    spyOn(subject, 'onKeyPress').and.callFake(() => { });
    const e = { event: { keyCode: 46 } };
    subject.onKeyPress(e);
    expect(subject.onKeyPress).toHaveBeenCalled();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fakeEvent = {
      event: {
        keyCode : 14, // Random number not 46 (46 is delete/decimal)
        preventDefault: function() {}
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  describe('Licensing', () => {
    it('should hide "Tax" column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide "Overhead" column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should display "Tax" and "Overhead" columns for US license', () => {
      const licenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));

      fixture = TestBed.createComponent(GetabComponent);
      component = fixture.componentInstance;
      component.payloadModel = <any>{};
      component.payloadModel.generalExpenseList = [];
      component.dataGrid = <any> {
        instance: {
          columnOption: jasmine.createSpy('columnOption')
        }
      };

      fixture.detectChanges();

      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });

   
  });

  describe('Add general expense', () => {
    it('should add a new grid row when the "add" button is clicked', fakeAsync(() => {
      // Arrange
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow') } }
      subject.payloadModel = <any>{generalExpenseList: [{ id: 1 }] }
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true} });

      // Act
      subject.addNewRow();
      tick(10);

      // Assert
      expect(subject.dataGrid.instance.addRow).toHaveBeenCalledTimes(1);
    }));

    it('should emit all items including the added item when added succesfully', fakeAsync(() => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{generalExpenseList: [
          { id: 1, quantity: 1 },
          {   // underlying data for the new row with default values.
            id: '2', generalExpense: undefined, quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal:  0, delete: false
          }] 
      }
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true} });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const newRowArgs = {
        data: { // the new row with modified values
          id: '2', generalExpense: 'new item', quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal:  0, delete: false
        }
      }
      subject.onRowInserted(newRowArgs);
      tick(1);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        generalExpenseList: [
          { id: 1, quantity: 1 },
          {
            id: '2', generalExpense: 'new item', quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal:  0, delete: false
          }
        ]
      });
    }));
  });

  describe('Edit general expense item', () => {
    it('should select all text when you start editing', () => {
      var editorArgs = {
        parentType: 'dataRow',
        editorOptions: { onFocusIn: null }
      };

      component.onEditorPreparing(editorArgs);
      expect(editorArgs.editorOptions.onFocusIn).toBeTruthy();
    });

    it('should emit all items when an item has been modified', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{generalExpenseList: [
        { id :1, generalExpense: 'item a', quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal:  0, delete: false }
      ] }
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true} });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const updateArgs = {
        oldData: {
          id :1, generalExpense: 'item a', quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal:  0, delete: false 
        },
        newData: {
          id :1, generalExpense: 'item a edit', quantity: 2, cost: 3, initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal:  8, delete: false 
        }
      }
      subject.onRowUpdating(updateArgs);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        generalExpenseList: [
            { id :1, generalExpense: 'item a edit', quantity: 2, cost: 3, initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal:  8, delete: false }
        ]
      });
    });
  });

  describe('Delete general expense item', ()=> {
    it('should flag an existing record as being deleted and emit all items', fakeAsync(() => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{generalExpenseList: [
        {
          id: '1', generalExpense: 'item a', quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        }
      ] }
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true} });
  
      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };
  
      // Act
      subject.deleteRow({ row: { key: { id: '1'} } });
      tick(1);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        generalExpenseList: [
          {
            id: '1', generalExpense: 'item a', quantity: 0, cost: 0, initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: true
          }
        ]
      });
    }));

    it('should remove the inserted row and NOT emit any items', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { cancelEditData: jasmine.createSpy('cancelEditData') } }
      subject.save = <any>{ emit: jasmine.createSpy('emit') };

      // Act
      const deleteArgs = { row: { inserted: true } };
      subject.deleteRow(deleteArgs);
      
      // Assert
      expect(subject.dataGrid.instance.cancelEditData).toHaveBeenCalled();
      expect(subject.save.emit).not.toHaveBeenCalled();
    });
  });

  describe('datasource updates', ()=> {
    it('should set the local datasource on first load', fakeAsync(() => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: () => { } } }

      // Act
      subject.payloadModel = <any>{
        generalExpenseList: [
          { id: '1', generalExpense: 'item a' },
          { id: '2', generalExpense: 'item b' }]
      };
      const changeArgs = <any>{ 
        payloadModel: {
          firstChange: true
        } 
      };

      subject.ngOnChanges(changeArgs);

      // Assert
      expect(subject.localItems.length).toBe(2);

    }));

    /**
     * This has the potential to lose data when working in a multi-user environment, we need to have a strategy in place to handle. 
     * Currently 2 users editing the same list of items will keep overwiting each others changes as we only ever publish our local state.
     * Additionally we could end up with the inconsistent totals, an item is edited by 1 user would be applied to the second users totals 
     * even though they have not made a change to that particular item.
     * */
    it('should update items in the local datasource when an update is recieved to match the totals from the server', fakeAsync(() => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.payloadModel = <any>{ generalExpenseList: [
        { id: '1', generalExpense: 'item a', quantity: 1, cost: 2, initialTotal: 0, tax: 3, overhead: 4, markup: 5, adjustedTotal: 0 },
        { id: '2', generalExpense: 'item b', quantity: 6, cost: 7, initialTotal: 0, tax: 8, overhead: 9, markup: 10, adjustedTotal: 0 }] 
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true} });
      fixture.detectChanges();

      // Act
      subject.payloadModel = <any>{ 
        generalExpenseList: [
          { id: '1', generalExpense: 'item a', quantity: 1, cost: 2, initialTotal: 3, tax: 3, overhead: 4, markup: 5, adjustedTotal: 33 },
          { id: '2', generalExpense: 'item b', quantity: 6, cost: 7, initialTotal: 42, tax: 8, overhead: 9, markup: 10, adjustedTotal: 99 },
        ]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: false} });

      // Assert
      expect(subject.localItems[0].initialTotal).toEqual(3);
      expect(subject.localItems[0].adjustedTotal).toEqual(33);
      
      expect(subject.localItems[1].initialTotal).toEqual(42);
      expect(subject.localItems[1].adjustedTotal).toEqual(99);
    }));
  });
});
 