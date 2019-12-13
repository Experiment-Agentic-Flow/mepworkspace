import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { EquipmenttabComponent } from './equipmenttab.component';
import { of, ReplaySubject } from 'rxjs';
import { CloseoutFacade, RateType, LicenseFacade } from '@hcworkspace/persist';
import { GridRowManagerService } from '@hcworkspace/utils-common';

describe('EquipmenttabComponent', () => {
  beforeEach(async(() => {
    const closeoutFacade = <any>{
      equipment$: of()
    };

    const licenseFacadeStub = <any>{
      isUkLicenseFlag$: of(true)
    };

    const gridServiceStub = {
      rowUpdated$: of(),
      rowDeleted$: of(),
      initialise: ()=> {}, 
      setDataSource: ()=> {}, 
      deleteRow: null,
      addRow: null
    };

    TestBed.overrideProvider(GridRowManagerService, { useFactory: ()=> gridServiceStub });
    TestBed.configureTestingModule({
      declarations: [EquipmenttabComponent],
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
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should initalise the grid service with the component instance of the grid after the view has initalised', async() => {

    const gridStub = <any>{ instance: { columnOption: ()=> {} }};
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialise = jasmine.createSpy('initialise');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.payloadModel = <any>{ equipmentList: [] };
    subject.dataGrid = gridStub;
    
    // Act
    fixture.detectChanges(); // Calls afterViewChanges on first call

    // Assert
    expect(gridServiceStub.initialise).toHaveBeenCalledWith(gridStub);

  });

  it('should provide the grid service with the inital data source of items when the view has initalised', async() => {

    const gridStub = <any>{ instance: { columnOption: ()=> {} }};
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.setDataSource = jasmine.createSpy('setDataSource') 

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = gridStub;
    subject.payloadModel = <any>{ equipmentList: [{ id: '1'}]}
    
    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.setDataSource).toHaveBeenCalledWith([{ id: '1'}]);

  });

  it('should configure the grid service to add new rows to the top of the grid.', async() => {

    const gridStub = <any>{ instance: { columnOption: ()=> {} }};
    const gridServiceStub = TestBed.get(GridRowManagerService);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = gridStub;
    subject.payloadModel = <any>{ equipmentList: [{ id: '1'}]}
    
    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.newRowPosition).toEqual("top");

  });

  it('should emit a new payload that contains all items including the deleted items flagged as such when an item has been deleted', async()=> {
    
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.rowDeleted$ = new ReplaySubject(1);
    gridServiceStub.deleteRow = (id) => { gridServiceStub.rowDeleted$.next({ id: id }); };

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ equipmentList: [{ id: '1' }, { id: '2' }] };

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    subject.deleteEquipment({row: { key: { id: '2' }}});

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [ { id: '1'}, {id: '2', delete: true }]});
  });

  it('should emit a new payload that contains all items including the modified item when an item has been updated', async()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ equipmentList: [{ id: '1', description: 'item a'}, { id: '2', description: 'item b'}] }; // Current payload with existing items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', description: 'item a edit' }); // Existing item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [ { id: '1', description: 'item a edit'}, { id: '2', description: 'item b'}]});
  });

  it('should emit a new payload that contains all items including a newly added item which has been edited and then emitted', async()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.rowUpdated$ = new ReplaySubject(1);

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ equipmentList: [] }; // // Current payload with no equipment items

    const emitSpy = jasmine.createSpy('emit');
    subject.save = <any>{ emit: emitSpy };
    fixture.detectChanges();
    await fixture.whenStable();

    // Act
    gridServiceStub.rowUpdated$.next({ id: '1', description: 'item a' }); // New item edited

    // Assert
    expect(emitSpy).toHaveBeenCalledWith({ equipmentList: [ { id: '1', description: 'item a'}]});
  });

  it('should apply "hot" i.e live updates to the existing item totals when new data is recieved so that server side calculations are reflected', ()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    const localItemForTest = { id: '1', description: 'item a', adjustedTotal: 0, initialTotal: 0 }
    gridServiceStub.applyHotUpdate = jasmine.createSpy('applyHotUpdate').and.callFake((id, updateFunc) => {
      updateFunc(localItemForTest) // call the actual update to check if applies the totals correctly to our item.
    });

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ equipmentList: []};
    fixture.detectChanges();

    // Act
    subject.ngOnChanges(<any>{ 
      payloadModel: { 
        currentValue: { equipmentList: [{id: '1', adjustedTotal: 10, initialTotal: 20}] }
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

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ equipmentList: []};
    fixture.detectChanges();

    // Act
    subject.ngOnChanges(<any>{ 
      payloadModel: {
        firstChange: true, 
        currentValue: { equipmentList: [{id: '1', adjustedTotal: 10, initialTotal: 20}] }
      }
    });

    // Assert
    expect(gridServiceStub.applyHotUpdate).not.toHaveBeenCalled();
  });

  it('should provide an item with default values and an Id when adding a new row', ()=> {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.addRow = jasmine.createSpy('addRow');

    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: ()=> {} }};
    subject.payloadModel = <any>{ equipmentList: [] };
    fixture.detectChanges();

    // Act
    subject.addEquipment();

    // Assert
    expect(gridServiceStub.addRow).toHaveBeenCalledWith(jasmine.objectContaining(
      {
        equipment: null, quantity: 0, rentalLength: 0, rateType: RateType.Hourly, rentalRate: 0,
        initialTotal: 0, tax: 0, overhead: 0, markup: 0, adjustedTotal: 0, delete: false
      }));

      expect(gridServiceStub.addRow.calls.first().args[0].id).toBeDefined();
  });

  it('should validate that a description has been specified', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;

    expect(subject.validateDescription({ value: null})).toBeFalsy();
    expect(subject.validateDescription({ value: undefined})).toBeFalsy();
    expect(subject.validateDescription({ value: ''})).toBeFalsy();
    expect(subject.validateDescription({ value: ' '})).toBeFalsy();

    expect(subject.validateDescription({ value: 'item'})).toBeTruthy();
  });
  
  describe('Licensing', () => {
    it('should hide `tax` column for UK license', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
      subject.payloadModel = <any>{ equipmentList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("tax", "visible", false);
    });

    it('should hide `overhead` column for UK license', () => {
      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
      subject.payloadModel = <any>{ equipmentList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(2);
      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledWith("overhead", "visible", false);
    });

    it('should NOT hide `overhead` and `tax` columns for US license', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);

      const fixture = TestBed.createComponent(EquipmenttabComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
      subject.payloadModel = <any>{ equipmentList: [] };
      fixture.detectChanges();

      expect(subject.dataGrid.instance.columnOption).toHaveBeenCalledTimes(0);
    });
  });

  it('should preventDefault only on delete keypress when caught with onKeyPress', () => {
    const fixture = TestBed.createComponent(EquipmenttabComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{ instance: { columnOption: jasmine.createSpy('columnOption') } };
    subject.payloadModel = <any>{ equipmentList: [] };
    fixture.detectChanges();

    const fakeEvent = {
      event: {
        keyCode: 88,
        preventDefault: function () { }
      }
    };
    spyOn(fakeEvent.event, 'preventDefault');
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();

    fakeEvent.event.keyCode = 46;
    subject.onKeyPress(fakeEvent);
    expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
  });
});