import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { IndirectlaborComponent } from './indirectlabor.component';
import { CloseoutFacade, LaborPayloadModel, IndirectLaborCrewItemModel, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';

describe('IndirectlaborComponent', () => {
  let component: IndirectlaborComponent;
  let fixture: ComponentFixture<IndirectlaborComponent>;
  let closeoutFacadeStub: CloseoutFacade;

  closeoutFacadeStub = <any> {
    LaborLandingShow(x: boolean) {},
    DirectLaborTotalsShow(x: boolean) {}
  }

  const licenseFacadeStub = <any> {
    get isUkLicenseFlag$() {
      return of(true);
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [IndirectlaborComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [IndirectlaborComponent,
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
        {provide: LicenseFacade, useFactory: () => licenseFacadeStub}
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IndirectlaborComponent);
    component = fixture.componentInstance;
    component.dataGrid = <any>{
      instance: {
        columnOption: jasmine.createSpy('columnOption')
      }
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
    const fakeEvent = {
      event: {
        keyCode : 14, // Random number not 46 (46 is delete)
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

  describe('licensing', () => {
    it('should hide "Burden" column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("burden", "visible", false);
    });

    it('should hide "Fringe" column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("fringe", "visible", false);
    });

    it('should hide "Hourly Cost" column for UK license', () => {
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(3);
      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledWith("hourlyCost", "visible", false);
    });

    it('should display "Burden", "Fringe" and "Hourly Cost" columns for US license ', () => {
      const licenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));

      fixture = TestBed.createComponent(IndirectlaborComponent);
      component = fixture.componentInstance;

      component.dataGrid = <any>{
        instance: {
          columnOption: jasmine.createSpy('columnOption')
        }
      };

      fixture.detectChanges();

      expect(component.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  describe('Add labor item', () => {
    it('should add a new row when the "add" button is clicked', fakeAsync(() => {
      // Arrange
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow') } };
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [{ id: 1 }]};
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      subject.addNewRow();
      tick(10);

      // Assert
      expect(subject.dataGrid.instance.addRow).toHaveBeenCalledTimes(1);
    }));

    it('should add the new row with default values including an id when the "add" button is clicked', fakeAsync(() => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow') } }
      subject.payloadModel = <any>{ indirectLaborCrewItemList: []}
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Act
      const newRowArgs = <any>{ data: { '__KEY__': '1' } }
      subject.onInitNewRow(newRowArgs);

      // Assert
      expect(newRowArgs).toEqual({
        data: {
          '__KEY__': '1',
          id: '1', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false
        }
      });
    }));

    it('should emit all items including the new item when added succesfully', fakeAsync(() => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ indirectLaborCrewItemList: [
        { id: '1', description: 'existing item', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false },
        { // underlying data for the new row with default values.
          id: '2', description: undefined, hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false
        }]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const newRowArgs = {
        data: { // the new row with modified values
          id: '2', description: 'new item', hours: 1, cost: 2, burden: 3, fringe: 4, hourlyCost: 5, total: 6, delete: false
        }
      }
      subject.onRowInserted(newRowArgs);
      tick(1);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        indirectLaborCrewItemList: [
          { id: '1', description: 'existing item', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false },
          { id: '2', description: 'new item', hours: 1, cost: 2, burden: 3, fringe: 4, hourlyCost: 5, total: 6, delete: false }
        ]
      });
    }));
  });

  describe('Edit labor item', () => {
    it('should select all text when you start editing', () => {
      var editorArgs = {
        parentType: 'dataRow',
        editorOptions: { onFocusIn: null }
      };

      component.onEditorPreparing(editorArgs);
      expect(editorArgs.editorOptions.onFocusIn).toBeTruthy();
    });

    it('should emit all items when an item is modified', () => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      subject.payloadModel = <any>{ indirectLaborCrewItemList:[
          { id: '1', description: 'item a', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false }
        ]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      // Act
      const updateRowArgs = {
        oldData: {
           id: '1', description: 'item a', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false
        },
        newData: {
          id: '1', description: 'item a edit', hours: 1, cost: 2, burden: 3, fringe: 4, hourlyCost: 5, total: 6, delete: false
        }
      }
      subject.onRowUpdating(updateRowArgs);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        indirectLaborCrewItemList: [
          {
            id: '1', description: 'item a edit', hours: 1, cost: 2, burden: 3, fringe: 4, hourlyCost: 5, total: 6, delete: false
          }
        ]
      });
    });
  });

  describe('Delete labor item', ()=> {
    it('should flag an existing record as being deleted and emit the changes', fakeAsync(() => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      const emitSpy = jasmine.createSpy('emit')
      subject.save = <any>{ emit: emitSpy };

      subject.payloadModel = <any>{ indirectLaborCrewItemList: [
          { id: '1', description: 'item a', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: false }
        ]
      };
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });
  
      // Act
      subject.deleteRow({ row: { key: { id: '1'} } });
      tick(1);

      // Assert
      expect(emitSpy.calls.argsFor(0)[0]).toEqual({
        indirectLaborCrewItemList: [
          { id: '1', description: 'item a', hours: 0, cost: 0, burden: 0, fringe: 0, hourlyCost: 0, total: 0, delete: true }
        ]
      });
    }));

    it('should remove the inserted row and NOT emit any changes', () => {
      const fixture = TestBed.createComponent(IndirectlaborComponent);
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
      const fixture = TestBed.createComponent(IndirectlaborComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { addRow: jasmine.createSpy('addRow'), columnOption: () => { } } }

      // Act
      subject.payloadModel = <any> {
        indirectLaborCrewItemList: [
          { id: '1', description: 'item a' },
          { id: '2', description: 'item b' }] 
      }
      subject.ngOnChanges(<any>{ payloadModel: { firstChange: true } });

      // Assert
      expect(subject.localItems.length).toBe(2);

    }));
  });
});
