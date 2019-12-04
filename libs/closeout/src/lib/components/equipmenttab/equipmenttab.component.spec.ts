import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { EquipmenttabComponent } from './equipmenttab.component';
import { of } from 'rxjs';
import { CloseoutFacade, RateType, LicenseFacade } from '@hcworkspace/persist';
import { By } from '@angular/platform-browser';
import { Directive, Input } from '@angular/core';

describe('EquipmenttabComponent', () => {
  let component: EquipmenttabComponent;
  let fixture: ComponentFixture<EquipmenttabComponent>;

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  beforeEach(async(() => {
    const closeoutFacade = <any>{
      get equipment$() {
        return of();
      }
    };

    const licenseFacadeStub = <any>{
      get isUkLicenseFlag$() {
        return of(true);
      }
    };

    TestBed.configureTestingModule({
      declarations: [EquipmenttabComponent, BusyStubDirective],
      imports: [DevextremeTestDoublesModule],
      providers: [
        EquipmenttabComponent,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EquipmenttabComponent);
    component = fixture.componentInstance;
    component.payloadModel = <any>{};
    component.dataGrid = <any>{
      instance: {
        columnOption: jasmine.createSpy('columnOption')
      }
    };
    fixture.detectChanges();
  });

  it('should be created', () => {

    const subject: EquipmenttabComponent = TestBed.get(EquipmenttabComponent);
    expect(subject).toBeTruthy();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fakeEvent = {
      event: {
        keyCode: 88,
        preventDefault: function () { }
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    component.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  it('should maintain row focus and highlight the first cell that has failed validation so that mistakes are corrected before any another grid action can be perfomed', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { editCell: jasmine.createSpy('editCell') } }
    subject.payloadModel = <any>{};

    subject.onRowValidating({ isValid: false, key: { rowIndex: 1}, brokenRules: [{ isValid: false, columnIndex: 2}]});

    expect(subject.dataGrid.instance.editCell).toHaveBeenCalled();
  });

  describe('Licensing', () => {
    it('should hide `tax` column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide `overhead` column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should NOT hide `overhead` and `tax` columns for US license', () => {

      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, "isUkLicenseFlag$").and.returnValue(of(false));

      fixture = TestBed.createComponent(EquipmenttabComponent);
      component = fixture.componentInstance;

      component.payloadModel = <any>{};
      component.payloadModel.equipmentList = [];
      component.dataGrid = <any>{
        instance: {
          columnOption: jasmine.createSpy('columnOption'),
        }
      };
      fixture.detectChanges();

      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  describe('Add equipment item', () => {
    it('should add a new row when the "add" button is clicked', fakeAsync(() => {
      // Arrange
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow') } };
      subject.payloadModel = <any>{ equipmentList: [{ id: 1 }]};
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      subject.addNewRow();
      tick(10);

      // Assert
      expect(subject.dataGrid.instance.addRow).toHaveBeenCalledTimes(1);
    }));

    it('should add the new row with default values including an id when the "add" button is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow') } }
      subject.payloadModel = <any>{ equipmentList: []}
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      const newRowArgs = <any>{ data: { '__KEY__': '1' } }
      subject.onInitNewRow(newRowArgs);

      // Assert
      expect(newRowArgs).toEqual({
        data: {
          '__KEY__': '1',
          id: '1', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        }
      });
    }));

    it('should emit the changes including the added item when added succesfully', fakeAsync(() => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ equipmentList: [
        { id: '1', description: 'existing item' },
        { // underlying data for the new row with default values.
          id: '2', description: undefined, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        }]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const newEquipmentArgs = {
        data: { // the new row with modified values
          id: '2', description: 'new item', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
          initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
        }
      }
      subject.onRowInserted(newEquipmentArgs);
      tick(1);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        equipmentList: [
          { id: '1', description: 'existing item' },
          {
            id: '2', description: 'new item', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
          }
        ]
      });
    }));
  });

  describe('Edit equipment item', () => {
    it('should select all text when you start editing', () => {
      var editorArgs = {
        parentType: 'dataRow',
        editorOptions: { onFocusIn: null }
      };

      component.onEditorPreparing(editorArgs);
      expect(editorArgs.editorOptions.onFocusIn).toBeTruthy();
    });

    it('should emit all items when an item is modified', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ equipmentList:[
          {
            id: 1, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
            initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
          }]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const updateEquipmentArgs = {
        oldData: {
          id: 1, description: 'item a', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        },
        newData: {
          id: 1, description: 'item a edit', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
          initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
        }
      }
      subject.onRowUpdating(updateEquipmentArgs);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        equipmentList: [
          {
            id: 1, description: 'item a edit', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
          }
        ]
      });
    });
  });

  describe('Delete equipment item', ()=> {
    it('should flag an existing record as being deleted and emit the changes', fakeAsync(() => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      subject.payloadModel = <any>{ equipmentList: [
          {
            id: '1', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
            initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
          }]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
  
      // Act
      subject.deleteRow({ row: { key: { id: '1'} } });
      tick(1);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        equipmentList: [
          {
            id: '1', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
            initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: true
          }
        ]
      });
    }));

    it('should remove the inserted row and NOT emit any changes', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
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
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }

      // Act
      subject.payloadModel = <any> {
        equipmentList: [
          { id: '1', description: 'item a' },
          { id: '2', description: 'item b' }] 
      }
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Assert
      expect(subject.localItems.length).toBe(2);

    }));

    /**
     * This has the potential to lose data when working in a multi-user environment, we need to have a strategy in place to handle. 
     * Currently 2 users editing the same list of items will keep overwiting each others changes as we only ever publish our local state.
     * Additionally we could end up with the inconsistent totals, an item is edited by 1 user would be applied to the second users totals 
     * even though they have not made a change to that particular item.
     * */
    it('should update the item totals in local datasource when an update is recieved to match those received from the server', fakeAsync(() => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.payloadModel = <any>{ 
        equipmentList: [
          { id: '1', description: 'item a', initialTotal: 0, adjustedTotal: 0 },
          { id: '2', description: 'item b', initialTotal: 0, adjustedTotal: 0 }
        ] 
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      subject.payloadModel = <any>{
        equipmentList: [
          { id: '1', description: 'item a', initialTotal: 1, adjustedTotal: 2 },
          { id: '2', description: 'item b', initialTotal: 3, adjustedTotal: 4 }
        ]
      };
      const changeArgs = <any>{ payloadModel: { firstChange: false } };
      subject.ngOnChanges(changeArgs);

      // Assert
      expect(subject.localItems[0].initialTotal).toEqual(1);
      expect(subject.localItems[0].adjustedTotal).toEqual(2);

      expect(subject.localItems[1].initialTotal).toEqual(3);
      expect(subject.localItems[1].adjustedTotal).toEqual(4);
    }));
  });
});