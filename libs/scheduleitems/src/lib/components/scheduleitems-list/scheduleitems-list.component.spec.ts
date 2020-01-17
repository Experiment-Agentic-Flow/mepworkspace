import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleItemsListComponent } from './scheduleitems-list.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { Directive, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
import { ScheduleitemsFacade } from '../../+state/scheduleitems/scheduleitems.facade';
import { GridRowManagerService } from '@hcworkspace/utils-common';
import { QuantityType } from '../../models/scheduleitem.model';

describe('ScheduleItemsListComponent', () => {

  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }

  let component: ScheduleItemsListComponent;
  let fixture: ComponentFixture<ScheduleItemsListComponent>;
  beforeEach(async(() => {
    const scheduleitemsFacadeStub = <any>{
      allScheduleitems$: of(),
    };

    const gridServiceStub = {
      rowUpdated$: of(),
      rowDeleted$: of(),
      initialize: () => { },
      setDataSource: () => { },
      deleteRow: null,
      addRow: null
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      getActiveLang() { return "" },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    }
    TestBed.overrideProvider(GridRowManagerService, { useFactory: () => gridServiceStub });
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      declarations: [ScheduleItemsListComponent, BusyStubDirective],
      providers: [
        { provide: ScheduleitemsFacade, useFactory: () => scheduleitemsFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: GridRowManagerService, useFactory: () => gridServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ScheduleItemsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const facade: ScheduleitemsFacade = TestBed.get(ScheduleitemsFacade);
    facade.allScheduleitems$ = of(<any>[]);

    expect(component).toBeTruthy();
  });

  it('should configure the grid so that new rows are automatically added to the bottom of the grid.', () => {

    const gridServiceStub = TestBed.get(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    //Act
    fixture.detectChanges();

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({ newRowPosition: 'bottom' }));
    expect(gridServiceStub.initialize.calls.first().args[1]).toEqual(jasmine.objectContaining({ autoAddNewRow: true }));
  });

  it('should provide the grid service with the schedule items grid instance.', () => {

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

    const scheduleitemsFacadeStub = TestBed.get(ScheduleitemsFacade);
    scheduleitemsFacadeStub.allScheduleitems$ = of([{ id: '1' }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.dataGrid = <any>{};;

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect(gridServiceStub.initialize.calls.first().args[2]).toEqual([{ id: '1' }]);
  });

  it('should provide add new rows with the correct default data', async () => {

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
        itemType: '',
        quantityType: QuantityType.countBased
      }
    }));
  });

  describe('Validate Symbol Unique', () => {
    it('should pass if the symbol being validated is for the same row', async () => {

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ dataSource: [{ id: '1', symbol: 'symbol-a' }] };
  
      const isUnique = subject.validateSymbolUnique({ value: 'symbol-a', data: <any>{ id: '1' } }); 
      expect(isUnique).toBeTruthy();
    });
  
    it('should pass if the symbol being entered has not been used', async () => {
  
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ dataSource: [{ id: '1', symbol: 'symbol-a' }] };
  
      const isUnique = subject.validateSymbolUnique({ value: 'symbol-b', data: <any>{ id: '2' } }); 
      expect(isUnique).toBeTruthy();
    });
  
    it('should fail if the symbol being entered has previously been used', async () => {
  
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.dataGrid = <any>{ dataSource: [{ id: '1', symbol: 'symbol-a' }] };
  
      const isUnique = subject.validateSymbolUnique({ value: 'symbol-a', data: <any>{ id: '2' } }); 
      expect(isUnique).toBeFalsy();
    });
  });
});