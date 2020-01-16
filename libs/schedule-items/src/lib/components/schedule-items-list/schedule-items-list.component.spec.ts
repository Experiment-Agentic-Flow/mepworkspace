import { async, TestBed } from '@angular/core/testing';
import { ScheduleItemsListComponent } from './schedule-items-list.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
import { GridRowManagerService } from '@hcworkspace/utils-common';
import { QuantityType } from '../../models/schedule-item.model';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';

describe('ScheduleItemsListComponent', () => {

  beforeEach(async(() => {
    const scheduleItemsFacadeStub = <any>{
      scheduleItems$: of(),
      scheduleItemTypes$: of(),
      loadAll() { }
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
    expect(gridServiceStub.initialize.calls.first().args[0]).toEqual(subject.dataGrid);
  });

  it('should provide the grid service with the schedule items to populate the grid', async () => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of(<any>[{ id: '1' }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{};;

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
    subject.dataGrid = <any>{};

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
    const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.get(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'schedule item type' }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    expect(subject.itemTypes).toEqual([
      { id: '0', name: 'schedule item type', },
      { id: '1', name: 'Equipment' } // dummy type added, remove once loading from server.
    ]);
  });

  it('should have a item types dropdown that displays a placeholder value', () => {
    const translocoService =  <TranslocoService>TestBed.get(TranslocoService);
    translocoService.translateObject = () => <any>'item type placeholder';
    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    expect(subject.lookupColumnOptions.placeholder).toEqual('item type placeholder');
  });
});