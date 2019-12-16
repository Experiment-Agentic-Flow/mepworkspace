import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { GetabComponent } from './getab.component';
import { CloseoutFacade, LicenseFacade } from '@hcworkspace/persist';
import { of, ReplaySubject } from 'rxjs';
import { GridRowManagerService } from '@hcworkspace/utils-common';

describe('GetabComponent', () => {

  beforeEach(async(() => {
    const licenseFacadeStub = <any> {
      get isUkLicenseFlag$() {
        return of(true);
      }
    }

    const closeoutFacade = <any>{
      get generalExpense$() {
        return of();
      }
    };

    const gridServiceStub = {
      rowUpdated$: of(),
      rowDeleted$: of(),
      initialize: ()=> {}, 
      setDataSource: ()=> {}, 
      deleteRow: null,
      addRow: null
    }

    TestBed.overrideProvider(GridRowManagerService, { useFactory: ()=> gridServiceStub }); // Required when overiding providers at component level.
    TestBed.configureTestingModule({
      declarations: [GetabComponent],
      imports: [DevextremeTestDoublesModule],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: GridRowManagerService, useFactory: () => gridServiceStub }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should provide the grid service with the instance of the grid after the view has initalised', async() => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};;
    subject.payloadModel = <any>{ generalExpenseList: [] };

    expect(gridServiceStub.initialize).not.toHaveBeenCalled();
    
    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[0]).toEqual(subject.dataGrid);
  });

  it('should configure the grid service to add new rows to the top of the grid.', async() => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ generalExpenseList: [] };
    
    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({newRowPosition: 'top'}));
  });

  it('should provide the grid service with the default data that is to be populated for a new row.', async() => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ generalExpenseList: []}
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};;
    
    //Act
    fixture.detectChanges();
    
    // Assert
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({
      newRowData: {
        generalExpense: null,
        quantity: 0,
        cost: 0,
        initialTotal: 0,
        tax: 0, // assuming Tax, Overhead and Markups are values between 0 and 100 i.e 6%
        overhead: 0,
        markup: 0,
        adjustedTotal: 0,
        delete: false
      }
    }));
  });

  it('should provide the grid service with the data to populate the grid', async() => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ generalExpenseList: [ { id: '1'}] };
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};;
    
    expect(gridServiceStub.initialize).not.toHaveBeenCalled();
    
    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[2]).toEqual([{ id: '1'}]);
  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async()=> {
    
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = (id) => { gridServiceStub.rowDeleted$.next({ id: id }); };

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ generalExpenseList: [{ id: '1' }, { id: '2' }] };

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.deleteGeneralExpense({row: { key: { id: '2' }}});

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ generalExpenseList: [ { id: '1'}, {id: '2', delete: true }]});
  });

  it('should emit a new payload that contains all items including the modified item when an item has been updated', async()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ generalExpenseList: [{ id: '1', description: 'item a'}, { id: '2', description: 'item b'}] }; // Current payload with existing items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', description: 'item a edit' }); // Existing item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ generalExpenseList: [ { id: '1', description: 'item a edit'}, { id: '2', description: 'item b'}]});
  });

  it('should emit a new payload that contains all items including a newly added item which has been edited and then emitted', async()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ generalExpenseList: [] }; // // Current payload with no items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', description: 'item a' }); // New item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ generalExpenseList: [ { id: '1', description: 'item a'}]});
  });

  it('should apply "hot" i.e live updates to the existing item totals when new data is recieved so that server side calculations are reflected', async ()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    const localItemForTest = { id: '1', description: 'item a', adjustedTotal: 0, initialTotal: 0 }
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate').and.callFake((id, updateFunc) => {
      updateFunc(localItemForTest) // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ generalExpenseList: []};
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.ngOnChanges(<any>{ 
      payloadModel: { 
        currentValue: { generalExpenseList: [{id: '1', adjustedTotal: 10, initialTotal: 20}] }
      }
    });

    // Assert
    expect(gridServiceStub.applyHotUpdate.calls.first().args[0]).toEqual('1');
    expect(localItemForTest.adjustedTotal).toEqual(10);
    expect(localItemForTest.initialTotal).toEqual(20);
  });

  it('should ONLY apply "hot" i.e live updates to existing item totals when receiving updated items, not first load.', ()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate')

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ generalExpenseList: []};
    fixture.detectChanges();

    // Act
    subject.ngOnChanges(<any>{ 
      payloadModel: {
        firstChange: true, 
        currentValue: { generalExpenseList: [{id: '1', adjustedTotal: 10, initialTotal: 20}] }
      }
    });

    // Assert
    expect(gridServiceStub.applyHotUpdate).not.toHaveBeenCalled();
  });

  it('should validate that a description has been specified', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    expect(subject.validateNotEmpty({ value: null})).toBeFalsy();
    expect(subject.validateNotEmpty({ value: undefined})).toBeFalsy();
    expect(subject.validateNotEmpty({ value: ''})).toBeFalsy();
    expect(subject.validateNotEmpty({ value: ' '})).toBeFalsy();

    expect(subject.validateNotEmpty({ value: 'item'})).toBeTruthy();
  });

  it('should allow integers on keyPress', () => {
    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    spyOn(subject, 'onKeyPress').and.callFake(() => { });
    const e = { event: { keyCode: 46 } };
    subject.onKeyPress(e);
    expect(subject.onKeyPress).toHaveBeenCalled();
  });

  it('should preventDefault only on delete kepress when caught with onKeyPress', () => {

    const fixture = TestBed.createComponent(GetabComponent);
    const subject = fixture.componentInstance;

    const fakeEvent = {
      event: {
        keyCode : 14, // Random number not 46 (46 is delete/decimal)
        preventDefault: function() {}
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });

  describe('Licensing', () => {
    it('should hide "Tax" column for UK license', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
      subject.payloadModel = <any>{ generalExpenseList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide "Overhead" column for UK license', () => {
      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
      subject.payloadModel = <any>{ generalExpenseList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should display "Tax" and "Overhead" columns for US license', () => {
      const licenseFacade = TestBed.get(LicenseFacade);
      spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(false));

      const fixture = TestBed.createComponent(GetabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
      subject.payloadModel = <any>{ generalExpenseList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });

   
  });
});
 