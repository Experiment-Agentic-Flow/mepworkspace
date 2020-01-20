import { async, TestBed } from '@angular/core/testing';
import { ScheduleItemsListComponent } from './schedule-items-list.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of, ReplaySubject } from 'rxjs';
import { GridRowManagerService } from '@hcworkspace/utils-common';
import { QuantityType } from '../../models/schedule-item.model';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';

describe('ScheduleItemsListComponent', () => {

  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      scheduleItems$: of(),
      scheduleItemTypes$: of(),
      loadAll() { },
      saveScheduleItem() { }
    };
    const gridServiceStub = {
      rowAdded$: of(),
      rowUpdated$: of(),
      rowDeleted$: of(),
      initialize: () => { },
      setDataSource: () => { },
      deleteRow: null,
      addRow: null
    };
    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      getActiveLang() { return "" },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    TestBed.overrideProvider(GridRowManagerService, { useFactory: () => gridServiceStub });
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [ScheduleItemsListComponent],
      providers: [
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: GridRowManagerService, useFactory: () => gridServiceStub }
      ]
    })
      .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    expect(subject).toBeTruthy();
  });

  it('should configure the grid so that new rows are automatically added to the bottom of the grid', () => {
    const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of([]);

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);

    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({ newRowPosition: 'bottom' }));
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({ autoAddNewRow: true }));
  });

  it('should provide the grid service with the schedule items grid instance', () => {
    const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of([]);

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[0]).toEqual(subject.scheduleItemsGrid);
  });

  it('should provide the grid service with the schedule items to populate the grid', async () => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleItemsFacadeStub.scheduleItems$ = of(<any>[{ id: '1' }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.scheduleItemsGrid = <any>{};

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[2]).toEqual([{ id: '1' }]);
  });

  it('should add new rows with default data', async () => {

    const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of([]);

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.scheduleItemsGrid = <any>{};

    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({
      newRowData: {
        symbol: null,
        description: null,
        labor: 0.000,
        price: 0.00,
        itemTypeId: null,
        quantityType: QuantityType.countBased
      }
    }));
  });

  it('should provide a list of schedule item types', () => {
    const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'schedule item type' }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    expect(subject.itemTypes).toEqual([
      { id: '0', name: 'schedule item type', },
    ]);
  });

  it('should have a item types dropdown that displays a placeholder value', () => {
    const translocoService =  <TranslocoService>TestBed.get(TranslocoService);
    translocoService.translateObject = () => <any>'item type placeholder';
    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    expect(subject.lookupColumnOptions.placeholder).toEqual('item type placeholder');
  });

  it('should save the schedule item type when a new schedule item is added and the assigned item type is also new', () => {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const scheduleItemsFacade: ScheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    scheduleItemsFacade.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType');
    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    // Act
    subject.lookupColumnOptions.onCustomItemCreating({ text: 'new-item-type' }) // Mock the selection of a new item type.
    const newItemTypeId = subject.itemTypes[0].id;
    gridServiceStub.rowAdded$.next({ id: '1', description: 'schedule-item', itemTypeId: newItemTypeId });

    expect(scheduleItemsFacade.saveScheduleItemType).toHaveBeenCalledWith({ id: newItemTypeId, name: 'new-item-type'});
  });

  it('should NOT save the schedule item type when a new schedule item is added and the assigned item type is existing', () => {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const scheduleItemsFacade: ScheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    scheduleItemsFacade.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType');
    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    // Act
    subject.itemTypes.push({ id: '1', name: 'existing-item-type' });
    gridServiceStub.rowAdded$.next({ id: '1', description: 'schedule-item', itemTypeId: '1' });

    expect(scheduleItemsFacade.saveScheduleItemType).not.toHaveBeenCalled();
  });

  it('should save the added schedule item', async () => {
    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');
    gridServiceStub.rowAdded$ = new ReplaySubject(1);

    const scheduleItemsFacade: ScheduleItemsFacade = TestBed.get(ScheduleItemsFacade);
    const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'saveScheduleItem').and.callFake(() => { });

    TestBed.createComponent(ScheduleItemsListComponent);

    // Act
    gridServiceStub.rowAdded$.next({ id: '1', description: 'schedule-item' });

    // Assert
    expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
  });
});