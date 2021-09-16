import { waitForAsync, TestBed } from '@angular/core/testing';
import { ScheduleItemsListComponent } from './schedule-items-list.component';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of, ReplaySubject } from 'rxjs';
import { GridRowManagerService } from '@hcworkspace/utils-common';
import { ScheduleItemsFacade } from '../../+state/schedule-items/schedule-items.facade';
import { StateService } from '../../application-services/state.service';
import { QuantityType } from '../../models/schedule-item.model';

describe('ScheduleItemsListComponent', () => {

  beforeEach(waitForAsync(() => {
    const scheduleItemsFacadeStub = <any>{
      scheduleItems$: of([]),
      scheduleItemTypes$: of([]),
      loadAll() { },
      addScheduleItem() { },
      saveScheduleItem() { },
      deleteScheduleItem() { }
    };
    const gridServiceStub = {
      rowAdded$: of(),
      rowUpdated$: of(),
      rowDeleted$: of(),
      initialize: () => { },
      setDataSource: () => { },
      deleteRow: null,
      addRow: null,
      setCellToFocus: () => { },
    };
    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      injectActiveLang() { return "" },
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ScheduleItemsFacade, useFactory: () => scheduleItemsFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: GridRowManagerService, useFactory: () => gridServiceStub },
        {
          provide: StateService, useValue: {
            estimateName$: of()
          }
        }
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
    const scheduleitemsFacadeStub = TestBed.inject(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of([]);

    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>). calls.first().args[1]).toEqual(jasmine.objectContaining({ newRowPosition: 'bottom' }));
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[1]).toEqual(jasmine.objectContaining({ autoAddNewRow: true }));
  });

  it('should provide the grid service with the schedule items grid instance', () => {
    const scheduleitemsFacadeStub = TestBed.inject(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of([]);

    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[0]).toEqual(subject.scheduleItemsGrid);
  });

  it('should provide the grid service with the schedule items to populate the grid', async () => {
    const translocoServiceStub = TestBed.inject(TranslocoService);
    translocoServiceStub.translateObject = () => <any>({ countBased: "Count Based", lengthBased: "Length Based" })

    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.setDataSource = jasmine.createSpy('setDataSource');

    const scheduleItemsFacadeStub = TestBed.inject(ScheduleItemsFacade);
    scheduleItemsFacadeStub.scheduleItems$ = of(<any>[{ id: '1', itemTypeName: '', quantityType: QuantityType.countBased }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.scheduleItemsGrid = <any>{};

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect((gridServiceStub.setDataSource as jasmine.Spy<InferableFunction>).calls.first().args[0]).toEqual([{ id: '1', itemTypeName: '', quantityType: QuantityType.countBased, quantityTypeName: 'Count Based' }]);
  });

  it('should provide the grid service with the schedule items to populate the grid, with no quantity type specified', async () => {
    const translocoServiceStub = TestBed.inject(TranslocoService);
    translocoServiceStub.translateObject = () => <any>({ countBased: "Count Based", lengthBased: "Length Based" })

    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.setDataSource = jasmine.createSpy('setDataSource');

    const scheduleItemsFacadeStub = TestBed.inject(ScheduleItemsFacade);
    scheduleItemsFacadeStub.scheduleItems$ = of(<any>[{ id: '1', itemTypeName: '', quantityType: '' }]);

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.scheduleItemsGrid = <any>{};

    fixture.detectChanges(); // Calls afterViewChanges on first call of detect changes.

    // Assert
    expect((gridServiceStub.setDataSource as jasmine.Spy<InferableFunction>).calls.first().args[0]).toEqual([{ id: '1', itemTypeName: '', quantityType: '', quantityTypeName: '' }]);
  });

  it('should add new rows with default data including display name lookups', () => {
    const translocoServiceStub = <TranslocoService>TestBed.inject(TranslocoService);
    translocoServiceStub.translateObject = () => <any>({ countBased: "Count Based", lengthBased: "Length Based" })

    const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
    scheduleitemsFacadeStub.scheduleItems$ = of([]);

    const gridServiceStub = TestBed.inject(GridRowManagerService);
    gridServiceStub.initialize = jasmine.createSpy('initialize');

    const fixture = TestBed.createComponent(ScheduleItemsListComponent);
    const subject = fixture.componentInstance;
    subject.scheduleItemsGrid = <any>{};

    //Act
    fixture.detectChanges();

    // Assert
    expect((gridServiceStub.initialize as jasmine.Spy<InferableFunction>).calls.first().args[1]).toEqual(jasmine.objectContaining({
      newRowData: {
        symbol: null,
        description: null,
        laborHours: 0.000,
        unitPrice: 0.00,
        itemTypeId: null,
        isUsed: false,
        quantityType: QuantityType.countBased,
        quantityTypeName: 'Count Based'
      }
    }));
  });

  describe('Schedule Item Types', () => {
    it('should provide a list of schedule item types for lookup', () => {
      const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'schedule item type' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      expect(subject.itemTypes).toEqual([
        { id: '0', name: 'schedule item type', },
      ]);
    });

    it('should select a pre-existing item type if the inputted value matches regardless of case and white space', () => {
      const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'existing item type' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const creatingArgs = { customItem: null, text: ' eXiSTing ItEM tyPe  ' };
      subject.lookupColumnOptions.onCustomItemCreating(creatingArgs);

      expect(creatingArgs.customItem.id).toEqual('0');
    });

    it('should create a new item type without leading and trailing white space when the inputted value does not match any pre-existing items', () => {
      const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'existing item' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const creatingArgs = {
        customItem: null,
        text: ' new item  ',
        element: {
          closest: (x) => {
            return {
              injectAttribute: (x) => {
                return 0;
              }
            }
          }
        }
      };
      subject.lookupColumnOptions.onCustomItemCreating(creatingArgs);

      expect(subject.itemTypes[1].name).toEqual('new item');
    });

    it('should NOT create a new item type when the inputted value is empty', () => {
      const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'existing item' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const creatingArgs = {
        customItem: null,
        text: '',
        element: {
          closest: (x) => {
            return {
              injectAttribute: (x) => {
                return 0;
              }
            }
          }
        }
      };
      subject.lookupColumnOptions.onCustomItemCreating(creatingArgs);

      expect(subject.itemTypes.length).toEqual(1);
    });

    it('should save the schedule item type when a new schedule item is added and the assigned item type is also new', () => {
      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.initialize = jasmine.createSpy('initialize');
      gridServiceStub.rowAdded$ = new ReplaySubject(1);

      const scheduleItemsFacade: ScheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacade.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType');
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      // Act
      subject.lookupColumnOptions.onCustomItemCreating(
        {
          text: 'new-item-type',
          element: {
            closest: (x) => {
              return {
                injectAttribute: (x) => {
                  return 0;
                }
              }
            }
          }
        });
      // Mock the selection of a new item type.
      const newItemTypeId = subject.itemTypes[0].id;
      gridServiceStub.rowAdded$.next({ id: '1', description: 'schedule-item', itemTypeId: newItemTypeId });

      expect(scheduleItemsFacade.saveScheduleItemType).toHaveBeenCalledWith({ id: newItemTypeId, name: 'new-item-type' });
    });

    it('should save the schedule item type when an updated schedule item is added and the assigned item type is also new', () => {
      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.initialize = jasmine.createSpy('initialize');
      gridServiceStub.rowUpdated$ = new ReplaySubject(1);

      const scheduleItemsFacade: ScheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacade.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType');
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      subject.lookupColumnOptions.onCustomItemCreating(
        {
          text: 'new-item-type',
          element: {
            closest: (x) => {
              return {
                injectAttribute: (x) => {
                  return 0;
                }
              }
            }
          }
        });

      // Mock the selection of a new item type
      const newItemTypeId = subject.itemTypes[0].id;
      gridServiceStub.rowUpdated$.next({ id: '1', description: 'schedule-item', itemTypeId: newItemTypeId });

      expect(scheduleItemsFacade.saveScheduleItemType).toHaveBeenCalledWith({ id: newItemTypeId, name: 'new-item-type' });
    });

    it('should NOT save the schedule item type when a new schedule item is added and the assigned item type is pre-existing', () => {
      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.initialize = jasmine.createSpy('initialize');
      gridServiceStub.rowAdded$ = new ReplaySubject(1);

      const scheduleItemsFacade: ScheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacade.saveScheduleItemType = jasmine.createSpy('saveScheduleItemType');
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      // Act
      subject.itemTypes.push({ id: '1', name: 'existing-item-type' });
      gridServiceStub.rowAdded$.next({ id: '1', description: 'schedule-item', itemTypeId: '1' });

      expect(scheduleItemsFacade.saveScheduleItemType).not.toHaveBeenCalled();
    });

    it('should force close the item type editor on "Enter" keypress once a value has been selected', () => {
      const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'existing item' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.scheduleItemsGrid = <any>{
        instance: {
          closeEditCell: jasmine.createSpy('')
        }
      }

      // Act
      subject.lookupColumnOptions.onSelectionChanged({ component: { _options: { opened: true } } });

      // Assert
      expect(subject.scheduleItemsGrid.instance.closeEditCell).toHaveBeenCalled();
    });

    it('should not force close if the editor is not open, when the item type editor on "Enter" keypress once a value has been selected', () => {
      const scheduleItemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleItemsFacadeStub.scheduleItemTypes$ = of([{ id: '0', name: 'existing item' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.scheduleItemsGrid = <any>{
        instance: {
          closeEditCell: jasmine.createSpy('')
        }
      }

      // Act
      subject.lookupColumnOptions.onSelectionChanged({ component: { _options: { opened: false } } });

      // Assert
      expect(subject.scheduleItemsGrid.instance.closeEditCell).not.toHaveBeenCalled();
    });

    it('should preventDefault only on delete kepress when caught with onKeyPress', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      const fakeEvent = {
        event: {
          key: 0, // Anything but 46
          preventDefault: function() {}
        }
      };
      spyOn(fakeEvent.event, 'preventDefault');
      subject.onKeyPress(fakeEvent);
      expect(fakeEvent.event.preventDefault).not.toHaveBeenCalled();
  
      fakeEvent.event.key = 46; // Delete key
      subject.onKeyPress(fakeEvent);
      expect(fakeEvent.event.preventDefault).toHaveBeenCalled();
    });
  });

  describe('Schedule Items', () => {
    it('should save added schedule items', () => {
      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.initialize = jasmine.createSpy('initialize');
      gridServiceStub.rowAdded$ = new ReplaySubject(1);

      const scheduleItemsFacade: ScheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
      const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'addScheduleItem').and.callFake(() => { });

      TestBed.createComponent(ScheduleItemsListComponent);

      // Act
      gridServiceStub.rowAdded$.next({ id: '1', description: 'schedule-item' });

      // Assert
      expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
    });

    it('should save updated schedule items', () => {
      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.initialize = jasmine.createSpy('initialize');
      gridServiceStub.rowUpdated$ = new ReplaySubject(1);

      const scheduleItemsFacade: ScheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
      const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'saveScheduleItem').and.callFake(() => { });

      TestBed.createComponent(ScheduleItemsListComponent);

      // Act
      gridServiceStub.rowUpdated$.next({ id: '1', description: 'schedule-item' });

      // Assert
      expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
    });

    it('should pre-lookup the item type and quantity type display names for the schedule item when loading', () => {
      const translocoServiceStub = <TranslocoService>TestBed.inject(TranslocoService);
      translocoServiceStub.translateObject = () => <any>({ countBased: "Count Based", lengthBased: "Length Based" })

      const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleitemsFacadeStub.scheduleItems$ = of(<any>[{ id: 'item-id-1', itemTypeId: 'item-type-id-1', quantityType: QuantityType.countBased }]);
      scheduleitemsFacadeStub.scheduleItemTypes$ = of(<any>[{ id: 'item-type-id-1', name: 'item type name' }]);

      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.setDataSource = jasmine.createSpy('setDataSource');

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);

      // Act
      fixture.detectChanges();

      // Assert
      expect(gridServiceStub.setDataSource).toHaveBeenCalledWith([
        { id: 'item-id-1', itemTypeId: 'item-type-id-1', itemTypeName: 'item type name', quantityType: QuantityType.countBased, quantityTypeName: 'Count Based' }]
      );
    });

    it('should lookup the item type name and set the item id when an item type is selected or created', () => {
      const scheduleitemsFacadeStub = <ScheduleItemsFacade>TestBed.inject(ScheduleItemsFacade);
      scheduleitemsFacadeStub.scheduleItems$ = of([]);
      scheduleitemsFacadeStub.scheduleItemTypes$ = of(<any>[{ id: 'item-type-id-1', name: 'item type name' }]);

      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      // Act
      const rowData = { itemTypeId: null, itemTypeName: null };
      subject.setItemTypeValue(rowData, 'item-type-id-1');

      // Assert
      expect(rowData.itemTypeId).toEqual('item-type-id-1');
      expect(rowData.itemTypeName).toEqual('item type name');
    });

    it('should export to Excel', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.scheduleItemsGrid = <any>{ instance: { exportToExcel: () => { } } };
      const exportToExcelSpy = spyOn(subject.scheduleItemsGrid.instance, 'exportToExcel');
      subject.exportToExcel();

      expect(exportToExcelSpy).toHaveBeenCalledWith(false);
    });

    it('should sanitize filename when exporting', () => {
      const stateService = TestBed.inject(StateService);
      stateService.estimateName$ = of('Est|Name');
      
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      const event = { fileName: '' };
      subject.onExporting(event);

      expect(event.fileName.substring(0, 11)).toEqual('Est_Name - ');
    });
  });

  describe('Validate unique symbol', () => {
    it('should pass if the symbol being validated is for the same row', async () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.scheduleItemsGrid = <any>{ dataSource: [{ id: '1', symbol: 'symbol-a' }] };

      const isUnique = subject.validateSymbolUnique({ value: 'symbol-a', data: <any>{ id: '1' } });
      expect(isUnique).toBeTruthy();
    });

    it('should pass if the symbol being entered has not been used', async () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.scheduleItemsGrid = <any>{ dataSource: [{ id: '1', symbol: 'symbol-a' }] };

      const isUnique = subject.validateSymbolUnique({ value: 'symbol-b', data: <any>{ id: '2' } });
      expect(isUnique).toBeTruthy();
    });

    it('should fail if the symbol being entered has previously been used including whitespace', async () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;
      subject.scheduleItemsGrid = <any>{ dataSource: [{ id: '1', symbol: 'symbol-a' }] };

      const isUnique = subject.validateSymbolUnique({ value: 'symbol-a ', data: <any>{ id: '2' } });
      expect(isUnique).toBeFalsy();
    });

    it('should call deleteScheduleItem on the scheduleItemsFacade when delete is clicked on the grid', () => {
      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.initialize = jasmine.createSpy('initialize');
      gridServiceStub.rowDeleted$ = new ReplaySubject(1);

      const scheduleItemsFacade: ScheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
      const scheduleItemsFacadeSpy = spyOn(scheduleItemsFacade, 'deleteScheduleItem').and.callFake(() => { });

      TestBed.createComponent(ScheduleItemsListComponent);

      // Act
      gridServiceStub.rowDeleted$.next({ id: '1', description: 'schedule-item' });

      // Assert
      expect(scheduleItemsFacadeSpy).toHaveBeenCalled();
    });
  });

  describe('Schedule Items that have been used for TakeOff', () => {
    it('should allow Symbol to be edited', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        cancel: false,
        data: {
          isUsed: true
        },
        column: { dataField: 'symbol' }
      }

      // Act
      subject.onEditingStart(<any>eventData);

      // Assert
      expect(eventData.cancel).toEqual(false);
    });

    it('should allow Description to be edited', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        cancel: false,
        data: {
          isUsed: true
        },
        column: { dataField: 'description' }
      }

      // Act
      subject.onEditingStart(<any>eventData);

      // Assert
      expect(eventData.cancel).toEqual(false);
    });

    it('should allow Labor to be edited', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        cancel: false,
        data: {
          isUsed: true
        },
        column: { dataField: 'laborHours' }
      }

      // Act
      subject.onEditingStart(<any>eventData);

      // Assert
      expect(eventData.cancel).toEqual(false);
    });

    it('should allow Price to be edited', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        cancel: false,
        data: {
          isUsed: true
        },
        column: { dataField: 'unitPrice' }
      }

      // Act
      subject.onEditingStart(<any>eventData);

      // Assert
      expect(eventData.cancel).toEqual(false);
    });

    it('should display Item Type as read only', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        rowType: 'data',
        data: {
          isUsed: true
        },
        column: { dataField: 'itemTypeId' },
        cellElement: { style: { opacity: 1 } }
      }

      // Act
      subject.onCellPrepared(eventData);

      // Assert
      expect(eventData.cellElement.style.opacity).toEqual(0.5);
    });

    it('should NOT allow the Item Type to be edited', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        cancel: false,
        data: {
          isUsed: true
        },
        column: { dataField: 'itemTypeId' }
      }

      // Act
      subject.onEditingStart(<any>eventData);

      // Assert
      expect(eventData.cancel).toEqual(true);
    });

    it('should display QuantityType as read only', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        rowType: 'data',
        data: {
          isUsed: true
        },
        column: { dataField: 'quantityType' },
        cellElement: { style: { opacity: 1 } }
      }

      // Act
      subject.onCellPrepared(eventData);

      // Assert
      expect(eventData.cellElement.style.opacity).toEqual(0.5);
    });

    it('should NOT allow the Quantity Type to be edited', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const eventData = {
        cancel: false,
        data: {
          isUsed: true
        },
        column: { dataField: 'quantityType' }
      }

      // Act
      subject.onEditingStart(<any>eventData);

      // Assert
      expect(eventData.cancel).toEqual(true);
    });

    it('should show the delete option as unavailable', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const classList = {
        add: null,
        _cssClass: '',
      }
      classList.add = (cssClass) => {
        classList._cssClass = cssClass;
      }

      const eventData = {
        rowType: 'data',
        data: {
          isUsed: true
        },
        rowElement: {
          classList: classList
        },
        column: { dataField: 'quantityType' },
      }

      // Act
      subject.onRowPrepared(eventData);

      // Assert
      expect(classList._cssClass).toEqual('disabledTrashCan');
    });

    it('should NOT be deleted', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.deleteRow = jasmine.createSpy('deleteRow');

      const eventData = {
        row: {
          key: {
            isUsed: true,
            id: "12345"
          }
        }
      }

      // Act
      subject.deleteRow(<any>eventData);

      // Assert
      expect(gridServiceStub.deleteRow).not.toHaveBeenCalled();
    });
  });

  describe('Delete Schedule Item', () => {
    it('should request the row be deleted', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const gridServiceStub = TestBed.inject(GridRowManagerService);
      gridServiceStub.deleteRow = jasmine.createSpy('deleteRow');

      const eventData = {
        row: {
          key: {
            isUsed: false,
            id: "12345"
          }
        }
      }

      // Act
      subject.deleteRow(<any>eventData);

      // Assert
      expect(gridServiceStub.deleteRow).toHaveBeenCalledWith("12345");
    });

    it('should show the delete option as available', () => {
      const fixture = TestBed.createComponent(ScheduleItemsListComponent);
      const subject = fixture.componentInstance;

      const classList = {
        add: null,
        _cssClass: '',
      }

      classList.add = (cssClass) => {
        classList._cssClass = cssClass;
      }

      const eventData = {
        rowType: 'data',
        data: {
          isUsed: false
        },
        rowElement: {
          classList: classList
        },
        column: { dataField: 'quantityType' },
        cellElement: { style: { opacity: 1 } }
      }

      // Act
      subject.onRowPrepared(eventData);
      subject.onCellPrepared(eventData);

      // Assert
      expect(classList._cssClass).not.toEqual('disabledTrashCan');
    });
  });
});
