import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { EquipmenttabComponent } from './equipmenttab.component';
import { of } from 'rxjs';
import { CloseoutFacade, RateType, LicenseFacade } from '@hcworkspace/persist';
import { By } from '@angular/platform-browser';
import { Directive, Input } from '@angular/core';
import { DxDataGridModule, DxButtonModule, DxDataGridComponent } from 'devextreme-angular';

describe('EquipmenttabComponent', () => {
  let component: EquipmenttabComponent;
  let fixture: ComponentFixture<EquipmenttabComponent>;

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
      declarations: [EquipmenttabComponent],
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

  describe('New Row Sorting', ()=> {
    it('should maintain the "inserted" column as the primary sort column when the sort order is modified so that inserted rows maintain there grid position', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } }
      subject.payloadModel = <any>{};
  
      subject.onOptionChanged({ fullName: 'quantity.sortOrder'});
  
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("isInserted", { sortOrder: "desc", sortIndex: 0 });
    });

    it('should ONLY sort the new row once editing of the new row has finished (i.e focus lost) so that it appears in the correct grid position based on the current sort', (done) => {
      
      // Arrange
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), refresh: jasmine.createSpy('refresh'), columnOption: () => { } } }
      subject.payloadModel = <any>{ equipmentList: [
          { id: '1', equipment: 'item-a', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false }
      ]};
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
      fixture.detectChanges();
      subject.addNewRow();
      subject.onRowValidating({ data: { isInserted: true }, isValid: true });
      
      // Act
      const editorArgs = {
        parentType: "dataRow",
        index: 1, 
        row: { data: { isInserted: true } },
        editorOptions: {
          onFocusIn: null,
          onFocusOut: null
        }
      }
      subject.onEditorPreparing(editorArgs);
      editorArgs.editorOptions.onFocusIn({element: { querySelector: ()=> { return { select(){}}}}});
      subject.gridFocusLost();

      // Adding wait of 1 second before evaluating results as focus lost delays the removal or flag in-case the focus loss was due to tabing to another edit row cell.
      setTimeout(() => {
        expect(subject.localItems[1]['isInserted']).toBeTruthy(); // maintains grid position.
        editorArgs.editorOptions.onFocusOut();
        
        subject.gridFocusLost();
        setTimeout(() => {
          expect(subject.localItems[1]['isInserted']).toBeFalsy(); // will be sorted in grid.
          expect(subject.dataGrid.instance.refresh).toHaveBeenCalled();
          done();
        }, 1100);

      }, 1001);
      
      // setTimeout(() => {
      //   expect(subject.localItems[1]['isInserted']).toBeFalsy(); // sorted in grid.
      //   expect(subject.dataGrid.instance.refresh).toHaveBeenCalled();
      //   done();
      // }, 2100);
    });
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

  describe('Add Rental Equipment', () => {

    it('should add a new row when the "add" button is clicked', async () => {
      // Arrange
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.payloadModel = <any>{ equipmentList: [
          { id: '1', equipment: 'item-a', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false }
      ]};
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
      fixture.detectChanges();

      // Act
      subject.addNewRow();
      await fixture.whenStable();
    
      // Assert
      expect(subject.localItems.length).toEqual(2);
    });

    it('should add the new row with an id and default values when the "add" button is clicked', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.payloadModel = <any>{ equipmentList: []}
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      subject.addNewRow();

      // Assert
      expect(subject.localItems[0].id).toBeDefined;
      expect(subject.localItems[0]).toEqual(jasmine.objectContaining(
        {
          equipment: null, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        }
      ));
    });

    it('should add the new row to the top of the grid by flagging the item as "inserted" when the "add" button is clicked', () => {
      // Arrange
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.payloadModel = <any>{ equipmentList: [
          { id: '1', equipment: 'item-a', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false }
      ]};
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
      fixture.detectChanges();

      // Act
      subject.addNewRow();
    
      // Assert
      expect(subject.localItems[1]['isInserted']).toBeTruthy();
    });

    it('should ONLY ever have a single row marked as inserted so that the correct row will be displayed at the top of the grid when the "add" button is clicked', () => {
      // Arrange
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }
      subject.payloadModel = <any>{ equipmentList: [
          { id: '1', equipment: 'item-a', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false, isInserted: true }
      ]};
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
      fixture.detectChanges();

      // Act
      subject.addNewRow();
    
      // Assert
      expect(subject.localItems[0]['isInserted']).toBeFalsy();
    });

    

    it('should add the new row with the first cell focused and in edit mode when the "add" button is clicked', async() => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      const getCellElementSpy = jasmine.createSpy('getCellElement');
      const focusCellSpy = jasmine.createSpy('focus');
      const editCellSpy = jasmine.createSpy('editCell')
      subject.dataGrid = <any>{ 
        instance: { 
          addRow: () => {},
          focus: focusCellSpy,
          editCell: editCellSpy,
          getCellElement: getCellElementSpy,
          columnOption: () => { } 
        } 
      }
      subject.payloadModel = <any>{ equipmentList: []}
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      subject.addNewRow();
      subject.onCellPrepared( { rowIndex: 0, columnIndex: 0, data: { isInserted: true } }) // Cell render event.
      
      // Assert
      expect(getCellElementSpy).toHaveBeenCalledWith(0,0);
      expect(focusCellSpy).toHaveBeenCalled();
      expect(editCellSpy).toHaveBeenCalledWith(0,0);
    });

    it('should NOT add a new row if there is already a row being added and it is invalid when the "add" button is clicked', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{  instance: {  columnOption: () => { } } }
      subject.payloadModel = <any>{ equipmentList: []}
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
      subject.addNewRow();

      // Act
      subject.addNewRow();
      
      // Assert
      expect(subject.localItems.length).toBe(1);
    });
  });

  describe('Edit Rental Equipment', () => {
    it('should select all text when you start editing a cell', () => {
      var editorArgs = {
        parentType: 'dataRow',
        editorOptions: { onFocusIn: null }
      };

      component.onEditorPreparing(editorArgs);
      expect(editorArgs.editorOptions.onFocusIn).toBeTruthy();
    });

    it('should save when an item is edited including all properties that were changed', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ equipmentList:[
          {
            id: '1', equipment: 'item a', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
            initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
          }]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const updateArgs = {
        oldData: {
          id: '1', equipment: 'item a', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
          initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
        },
        newData: {
          id: '1', equipment: 'item a edit', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
          initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
        }
      }
      subject.onRowUpdating(updateArgs);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        equipmentList: [
          {
            id: '1', equipment: 'item a edit', quantity: 1, rentalLength: 2, rateType: RateType.Daily, rentalRate: 3,
            initialTotal: 4, tax: 5, overhead: 6, markup: 7, adjustedTotal: 8, delete: false
          }
        ]
      });
    });
  });

  describe('Delete Rental Equipment', ()=> {
    it('should remove the row when and emit the changes when the "delete" icon is clicked', () => {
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

      // Assert
      expect(subject.localItems.length).toBe(0);
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        equipmentList: [
          {
            id: '1', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
            initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: true
          }
        ]
      });
    });

    it('should remove the row and emit the changes when deleting a pre-existing row', () => {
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

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        equipmentList: [
          {
            id: '1', quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
            initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: true
          }
        ]
      });
    });

    it('should remove the row and NOT emit any changes when deleting a new row that has not yet been saved when the "delete" icon is clicked', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { cancelEditData: jasmine.createSpy('cancelEditData') } }
      subject.save = <any>{ emit: jasmine.createSpy('emit') };

      // Act
      subject.addNewRow();
      const deleteArgs = { data: { isInserted: true } } ;
      subject.deleteRow(deleteArgs);
      
      // Assert
      expect(subject.localItems.length).toBe(0);
      expect(subject.save.emit).not.toHaveBeenCalled();
    });

    it('should remove the row and NOT emit any changes when deleting a new row that has not yet been saved when the "Escape" key is pressed', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { cancelEditData: jasmine.createSpy('cancelEditData') } }
      subject.save = <any>{ emit: jasmine.createSpy('emit') };

      // Act
      subject.addNewRow();
      const args = { event: { key: 'Escape'} } ;
      subject.onKeyDown(args);
      
      // Assert
      expect(subject.localItems.length).toBe(0);
      expect(subject.save.emit).not.toHaveBeenCalled();
    });
  });

  describe('Datasource Updates', ()=> {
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