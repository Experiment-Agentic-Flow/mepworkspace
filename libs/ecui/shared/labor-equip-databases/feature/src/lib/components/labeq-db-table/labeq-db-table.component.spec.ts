import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BsConfirmModalComponent, ConfirmModalData, MoreKeys, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableComponent } from './labeq-db-table.component';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';
import { LabEqItem, LabEqItemRow } from '../../models/labeqitemrow';
import { StateService } from 'libs/ecui/shared/components/src/application-services/state.service';
import { LabEqDbDto, LabEqDbsFacade, LabEqDbsFacadeStub, LabEqRateTableDto, LabEqTradeDto, MockLabEqRateTableDto, MockLabEqTradeDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { UserAppSettingManager, UserAppSettingsLabEqDb } from "@hcworkspace/ecui/shared/components";
import { EventEmitter } from '@angular/core';
import { LabEqService } from '../../utils/labeq-service';
import { ConfirmDialogComponent } from '@ngneat/dialog/lib/built-in-dialogs';

describe('LabEqDbTableComponent', () => {
    let component: LabEqDbTableComponent;
    let fixture: ComponentFixture<LabEqDbTableComponent>;
    let rateTables: LabEqRateTableDto[];
    let trades: LabEqTradeDto[];
    let items: LabEqDbDto[];
    let settings = {} as UserAppSettingsLabEqDb;
    
    const snackBarServiceStub = <any>{
        show() { },
        clearEntry() { }
    };

    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { } });
      },
      saveUserSettings: (settings: any) => {},
      updateUserSettings: (propertyPath: string, data: any) => {}
    };    

    const labeqServiceStub = <any>{
        createRateTableSelected: (value: any) => {}
    }

    beforeEach(async() => {
        await TestBed.configureTestingModule({
            declarations: [
                LabEqDbTableComponent,
            ],
            imports: [
                UtilsCommonModule,
                UiCommonModule,
                FormsModule,
                HttpClientModule,
                TranslocoTestingModule,
                TranslocoLocaleModule.forRoot(),
                StoreModule.forRoot({})
            ],
            providers: [
                {
                    provide: TRANSLOCO_CONFIG,
                    useValue: {
                        prodMode: true,
                        missingHandler: { logMissingKey: false },
                    },
                },
                { provide: StateService, useFactory: () => stateServiceStub },                
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
                { provide: LabEqService, useFactory: ()=> labeqServiceStub},
                LabEqDbsFacadeStub.provide(),
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqDbTableComponent);
        component = fixture.componentInstance;

        settings = {} as UserAppSettingsLabEqDb;

        fixture.detectChanges();
        rateTables = MockLabEqRateTableDto.getMockRateTables();
        trades = MockLabEqTradeDto.getMockTrades();

        const snackbarServiceStub = TestBed.inject(SnackbarService);
        const translocoServiceStub = TestBed.inject(TranslocoService);

        const databaseTable = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);

        component.table = databaseTable;
        component.tableType = TableType.databases;
        items = [
            <any>{
                id: 'item1',
                name: 'test-item',
                code: 'c1'
            },
            <any>{
                id: 'item2',
                name: 'test-item-2',
                code: 'c2'
            },
            <any>{
                id: 'item3',
                name: 'test-item-3',
                code: 'c3'
            }
        ];
        component.items = items;

        component.table.items = items.map(item => new LabEqItemRow(TableType.databases, item));

        databaseTable.selectedId = "item2";
        component.table.selectedRow = new LabEqItemRow(TableType.databases, new LabEqDbDto());
        component.table.selectedRow.codeLogic = new TextInputLogic();
        component.table.selectedRow.nameLogic = new TextInputLogic();
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
        component.ngOnInit();
    });

    describe('onTextEditChanged', () => {
        it('should emit createItem', () => {
            const spy = spyOn(component.createItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1',
                        lastModified : new Date()
                    },
                    isNewItem: true,
                    code: 'cl',
                    codeLogic: <any>{
                        errorCode: '',
                        hasError: false
                    },
                    nameLogic: <any>{
                        errorCode: '',
                        hasError: false
                    },
                    name:'item1'
                },
                fieldName: 'name',
                newValue: 'test-item-updated'
            };
            component.table.items = [eventOrg.row];
            component.onTextEditChanged(eventOrg);
            expect(spy).toHaveBeenCalledWith(eventOrg.row.labEqItem);
            expect(component.disableCreateButton).toBe(false);
        });

        it('should emit updateItem', () => {
            const spy = spyOn(component.updateItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1',
                        lastModified : new Date()
                    },
                    isNewItem: false,
                    code: 'cl',
                    codeLogic: <any>{
                        errorCode: '',
                        hasError: false
                    },
                    nameLogic: <any>{
                        errorCode: '',
                        hasError: false
                    },
                    name:'test-item'
                },
                fieldName: 'name',
                newValue: 'test-item-updated'
            };
            component.table.items = [eventOrg.row];
            component.onTextEditChanged(eventOrg);
            expect(spy).toHaveBeenCalledWith(eventOrg.row.labEqItem);
            expect(component.disableCreateButton).toBe(false);
        });

        it('should not emit createItem or updateItem when code is empty', () => {
            const updateItemSpy = spyOn(component.updateItem, 'emit');
            const createItemSpy = spyOn(component.createItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: '',
                        lastModified : new Date()
                    },
                    isNewItem: true,
                    code: '',
                    codeLogic: <any>{
                        errorCode: ''
                    },
                    nameLogic: <any>{
                        errorCode: '',
                        hasError: false
                    },
                    name:'test-item'
                },
                fieldName: 'name',
                newValue: 'test-item'

            };
            component.table.items = [eventOrg.row];
            component.table.hasCodeField = true;
            component.onTextEditChanged(eventOrg);
            expect(updateItemSpy).not.toHaveBeenCalled();
            expect(createItemSpy).not.toHaveBeenCalled();
            expect(component.disableCreateButton).toBe(true);
        });

        it('should return from onTextEditChanged() when the field has error ', () => {
            const updateItemSpy = spyOn(component.updateItem, 'emit');
            const createItemSpy = spyOn(component.createItem, 'emit');
            component.disableCreateButton = true;
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: '',
                        lastModified : new Date()
                    },
                    isNewItem: true,
                    hasCodeField: true,
                    code: '',
                    codeLogic: <any>{
                        errorCode: 'required',
                        hasError: true
                    },
                    nameLogic: <any>{
                        errorCode: '',
                        hasError: false
                    },
                    name:'test-item'
                },
                fieldName: 'name',
                newValue: 'test-item'

            };
            component.table.items = [eventOrg.row];
            component.table.hasCodeField = true;
            component.onTextEditChanged(eventOrg);
            expect(updateItemSpy).not.toHaveBeenCalled();
            expect(createItemSpy).not.toHaveBeenCalled();
            expect(component.disableCreateButton).toBe(false);
        });
    });

    describe('invokeCommandOnRow', () => {
        it('should not emit deleteItem on null event', () => {
            const spy = spyOn(component.deleteItem, 'emit');
            component.invokeCommandOnRow(null);
            expect(spy).not.toHaveBeenCalled();
        });

        it('should not emit deleteItem', () => {
            const spy = spyOn(component.deleteItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1'
                    },
                    isNewItem: true
                },
                menuItem: MoreKeys.Delete
            };
            component.invokeCommandOnRow(eventOrg);
            expect(spy).not.toHaveBeenCalled();
        });

        it('should emit deleteItem', () => {
            const spy = spyOn(component.deleteItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1'
                    },
                    isNewItem: false
                },
                menuItem: MoreKeys.Delete
            };
            component.invokeCommandOnRow(eventOrg);
            expect(spy).toHaveBeenCalled();
        });

        it('should emit selectedId', () => {
            const spy = spyOn(component.editItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1'
                    },
                    isNewItem: false
                },
                menuItem: MoreKeys.Edit
            };
            component.invokeCommandOnRow(eventOrg);
            expect(spy).toHaveBeenCalled();
        });

        it('should change selectedId of table when Up', () => {
            const eventOrg = <any>{
                row: component.table.items[1] as LabEqItemRow,
                menuItem: MoreKeys.Up
            };
            component.table.selectedId = 'item2';
            component.invokeCommandOnRow(eventOrg);
            expect(component.table.selectedId).toBe("item1");
        });

        it('should change selectedId of table when Down', () => {
            const eventOrg = <any>{
                row: component.table.items[0] as LabEqItemRow,
                menuItem: MoreKeys.Down
            };
            component.table.selectedId = 'item1';
            component.invokeCommandOnRow(eventOrg);
            expect(component.table.selectedId).toBe("item2");
        });
    });

    describe('createLabEqItemRow', () => {
        it('should create LabEqItemRow for trades', () => {
            const result = component.createLabEqItemRow();
            expect(result).toBeInstanceOf(LabEqItemRow);
        });
        it('should create LabEqItemRow for crews', () => {
            const result = component.createLabEqItemRow("Crews");
            expect(result).toBeInstanceOf(LabEqItemRow);
        });
        it('should create LabEqItemRow for databases', () => {
            const translocoService = TestBed.inject(TranslocoService);
            let laborDbLabel = translocoService.translate('labeqdbs.laborDatabase');
            const spy = spyOn(component, "onTextEditChanged");
            const result = component.createLabEqItemRow(component.laborTablesName);

            expect(result).toBeInstanceOf(LabEqItemRow);
            expect(spy).toHaveBeenCalledWith({row:result, fieldName: "name", newValue: component.generateDefaultValue(laborDbLabel, 'name')});
        });
        it('should create LabEqItemRow for rateTables', () => {
            const spy = spyOn(component, "editLabEqItemRow");
            const textSpy = spyOn(component, "onTextEditChanged");

            let labEqRateTableDto = new LabEqRateTableDto();
            labEqRateTableDto.id = '1';
            labEqRateTableDto.name = 'Test 1';
    
            let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
            spyOnProperty(labEqDbsFacade, 'getCreatedRateTable$', 'get').and.returnValue(of(labEqRateTableDto));

            let service = TestBed.inject(LabEqService);
            let serviceSpy = spyOn(service, "createRateTableSelected");
            const result = component.createLabEqItemRow("Rate Tables");
            const translocoService = TestBed.inject(TranslocoService);
            let untitled = translocoService.translate('labeq.rateTables.untitled');

            expect(serviceSpy).toHaveBeenCalledWith(true);
            expect(result).toBeInstanceOf(LabEqItemRow);
            expect(spy).toHaveBeenCalled();
            expect(textSpy).toHaveBeenCalledWith({row:result, fieldName: "name", newValue: component.generateDefaultValue(untitled, 'name')});
            
        });
        it('should create LabEqItemRow for blends', () => {
            const result = component.createLabEqItemRow();
            expect(result).toBeInstanceOf(LabEqItemRow);
        });

        xit('should snackbar for non database items', () => {
            const snackbarSpy = spyOn(component, 'showSnackbar');
            component.isNewLabEqDb = true;
            component.showHeaderCard = true;
            let service = TestBed.inject(LabEqService);
            let spy = spyOn(service, "createRateTableSelected");

            const result = component.createLabEqItemRow();
            expect(result).toBeUndefined();

            expect(snackbarSpy).toHaveBeenCalled();
            expect(spy).toHaveBeenCalledWith(true);
        });
    });

    describe('onTableKey', () => {
        it('should call stopPropagation', () => {
            const eventArg = <any>{
                ctrlKey: true,
                key: 'f',
                stopPropagation() { },
                preventDefault() { }
            };
            const spy = spyOn(eventArg, 'stopPropagation');
            component.onTableKeyUp(eventArg, component.table);
            component.onTableKeyDown(eventArg, component.table);
            expect(spy).toHaveBeenCalled();
        });
    });

    describe('Table', () => {
        it('should call initializeTitles', () => {
            const spy = spyOn(component.table, 'initializeTitles');
            component.table.languageChanged();
            expect(spy).toHaveBeenCalled();
            expect(component.untitled).toEqual("en.labeq.rateTables.untitled");
        });
    });

    describe('labeqitemrow', () => {
        it('should call TextInputValidator', () => {
            const item = component.table.items[0];
            const code = item.validateCodeKey();
            const key = item.validateNameKey();

            expect(key).toBeTruthy();
            expect(code).toBeTruthy();
        });

        it('should call code setter', () => {
            const item = component.table.items[0];
            item.code = 'updated';
            expect(item.code).toBe('updated');
        });

        it('should call name setter', () => {
            const item = component.table.items[0];
            item.name = 'updated';
            expect(item.name).toBe('updated');
        });


        it('should call id setter', () => {
            const item = component.table.items[0];
            item.id = 'updated-id';
            expect(item.id).toBe('updated-id');
        });

        it('should call lastModified setter', () => {
            const item = component.table.items[0];
            const date = new Date();
            item.lastModified = date;
            expect(item.lastModified).toBe(date);
        });
    });


    describe('deleteLabEqItemRow', () => {
        it('should assign next item as selectedId', () => {
            const table = component.table;
            table.items = trades.map(elem => new LabEqItemRow(TableType.databases, elem, true));  
            const item = component.table.items[1];
            component.deleteLabEqItemRow(item);
            //expect(component.table.selectedId).toBe("item3");
        });

        it('should assign previous item as selectedId', () => {
            const item = component.table.items[2];
            component.deleteLabEqItemRow(item);
            expect(component.table.selectedId).toBe("item2");
        });

        it('should display a delete confirmation modal', () => {
            component.deleteConfirmModal = new BsConfirmModalComponent();
            let confirmModalData = new ConfirmModalData();
            confirmModalData.title = 'Delete DB';
            confirmModalData.cancelText = 'Cancel';
            confirmModalData.okText = 'Ok';
            component.confirmDeleteDialogData = confirmModalData;
            component.showConfirmDeleteDialog = true;

            const table = component.table;
            table.items = trades.map(elem => new LabEqItemRow(TableType.databases, elem, true));  
            const item = component.table.items[1];
            item.isNewItem = false;

            const spy = spyOn(component.deleteConfirmModal, 'show');            
            component.deleteLabEqItemRow(item);
            fixture.detectChanges();
            expect(spy).toHaveBeenCalled();
            expect(component.showConfirmDeleteDialog).toBeTruthy();
        });

        it('confirm Ok on delete DB', () => {
            component.deleteConfirmModalData =  component.table.items[2];
            component.confirmOk();
            expect(component.deleteConfirmModalData).toBe(null);
        });

        it('cancel clicked on delete DB', () => {
            component.confirmCancel();
            expect(component.deleteConfirmModalData).toBe(null);
        });
    });

    describe('selectedRow', () => {
        it('should set selectedRow on RowClick', () => {
            const item = component.table.items[1];
            const eventArg = <any>{ row: item, textInputFieldName: 'name' };
            component.selectedTable = new EventEmitter();
            const spy = spyOn(component.selectedTable, 'emit');

            component.onRowClick(eventArg);
            expect(component.table.selectedRow).toBe(item);
            expect(spy).toHaveBeenCalled()
        });

        it('should set selectedRow on onRowDoubleClick', () => {
            const item = component.table.items[2];
            const eventArg = <any>{ row: item };
            component.selectedTable = new EventEmitter();
            const spy = spyOn(component.selectedTable, 'emit');

            component.onRowDoubleClick(eventArg);
            expect(component.table.selectedRow).toBe(item);
            expect(spy).toHaveBeenCalled()
        });


        it('should set selectedId as undefined on onNonRowClick', () => {
            const item = component.table.items[2];
            const eventArg = <any>{ row: item };

            component.onNonRowClick();
            expect(component.table.selectedId).toBeUndefined();
        });

    });

    describe('disableCreateButton', () => {
        it('should check create button status', () => {
            const item = component.table.items[1];
            const eventArg = <any>{ row: item, textInputFieldName: 'name' };
            component.selectedTable = new EventEmitter();
            const spy = spyOn(component.selectedTable, 'emit');
            component.onRowClick(eventArg);
            expect(component.table.selectedRow).toBe(item);
            expect(spy).toHaveBeenCalled();

            component.table.selectedRow.codeLogic = new TextInputLogic();
            component.table.selectedRow.codeLogic.value = '';
            component.table.selectedRow.codeLogic.errorCode = 'error';
            //expect(component.disableCreateButton).toBe(true);

            component.table.selectedRow.nameLogic = new TextInputLogic();
            component.table.selectedRow.codeLogic.value = 'name';
        });
    });

    //TODO: This need to revisit
    /*
    describe('databaseNameEditingComplete', () => {
        it("databaseNameEditingComplete", () => {
            component.labEqDbDto.name = "first";
            component.databaseNameEditingComplete();
            component.databaseNameLogic.value = "new name";
            component.databaseNameEditingComplete();
            component.databaseNameLogic.value = "";
            component.databaseNameEditingComplete();
            component.databaseNameLogic.value = "hello";
            component.existingOtherLabEqDbNames = ["hello"];

            component.databaseNameEditingComplete();
            component.labEqDbDto.name = 'current name';
            component.databaseNameLogic.value = "new name";
            component.existingOtherLabEqDbNames = ["new name"];
            component.databaseNameEditingComplete();
        });

        it("should emit createItem without existing names", () => {
            component.databaseNameLogic.setValueDirect("new name");
            component.labEqDbDto.name = 'current name';
            component.existingOtherLabEqDbNames = [];
            component.databaseNameEditingComplete();
        });

        it("should emit updateItem without existing names", () => {
            component.databaseNameLogic.setValueDirect("new name");
            component.labEqDbDto.name = 'current name';
            component.isNewLabEqDb = false;
            component.existingOtherLabEqDbNames = [];
            component.databaseNameEditingComplete();
        });

        it("should create new id", () => {
            component.databaseNameLogic.setValueDirect("new name");
            component.labEqDbDto.name = 'current name';
            component.labEqDbDto.id = undefined;
            component.existingOtherLabEqDbNames = [];
            component.databaseNameEditingComplete();
            expect(component.labEqDbDto.id).not.toBeUndefined();
        });
    });
  */

    //TODO: This need to revisit
    it('should validateName', () => {
        let table = component.table;
        table.hasCodeField = true;
        const row0 = table.items[0];
        const row1 = table.items[1];
        let result = component.validateFieldChange(row0, "code", "hello");
        expect(result.errorCode).toBeFalsy();

        result = component.validateFieldChange(row1, "code", row0.code);
        expect(result.errorCode).toBeTruthy();
        expect(component.disableCreateButton).toBe(true);

        row0.isNewItem = true;
        result = component.validateFieldChange(row0, "code", " ");
        expect(result.errorCode).toBeFalsy();
        //expect(component.disableCreateButton).toBe(false);

        row0.isNewItem = false;
        result = component.validateFieldChange(row0, "code", " ");
        expect(result.errorCode).toBeTruthy();
        expect(component.disableCreateButton).toBe(true);

    });


    describe('showSnackbar', () => {
        it('should call show of snackbar', () => {
            const snackbarStub = TestBed.inject(SnackbarService);
            const snowSpy = spyOn(snackbarStub, 'show');

            component.showSnackbar('message', SnackbarEntryMessageType.Success);
            expect(snowSpy).toHaveBeenCalled();
        });

        it('should call show with data of snackbar', () => {
            const snackbarStub = TestBed.inject(SnackbarService);
            const snowSpy = spyOn(snackbarStub, 'show');

            component.showSnackbar('message', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Retry, 'test data', () => { });
            expect(snowSpy).toHaveBeenCalled();
        });
    });



    describe('restored', () => {
   
    it('should duplicateLabEqItemRow', () => {
      const table = component.table;
      table.items = rateTables.map(elem => new LabEqItemRow(TableType.databases, elem, true));
      const numberOfRows = table.items.length
      let row0 = table.items[0];
      let service = TestBed.inject(LabEqService);
      let spy = spyOn(service, "createRateTableSelected");

      component.duplicateLabEqItemRow(row0);
      expect(table.items.length).toBe(numberOfRows+1);
      expect(table.items.length).toBe(numberOfRows+1);
      expect(table.items.last().id !== row0.id).toBe(true);
      expect(spy).toHaveBeenCalledWith(false);
    });
 
    it('should createLabEqItemDto', () => {
      let item = LabEqItemRow.createLabEqItemDto(TableType.crews);
      item = LabEqItemRow.createLabEqItemDto(TableType.trades);
      item = LabEqItemRow.createLabEqItemDto(TableType.rateTables);
      item = LabEqItemRow.createLabEqItemDto(TableType.blends);
    });
  
    it("loadUserSettings", () => {
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      let tableTrades = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);      
      settings.page = { closedTables: {}, tableHeights: {} };
      settings.page.closedTables = undefined;
      settings.page.tableHeights = undefined;
      component.loadUserSettings();
  
      tableTrades.isVisible = true;
      settings.page.closedTables = {};
      settings.page.closedTables[TableType.trades] = true;
      component.loadUserSettings();
      //expect(tableTrades.isVisible).toBe(false);
  
      settings.page.tableHeights = {};
      settings.page.tableHeights[TableType.trades] = "";
      component.loadUserSettings();
      settings.page.tableHeights[TableType.trades] = "1px";
      component.loadUserSettings();
      //expect(tableTrades.containerDivHeight).toBe("1px");
  
      //expect(tableTrades.isVisible).toBe(false);
    });
  
    it("saveUserSettings", () => {
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      let tableTrades = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);      
      settings.page = { closedTables: {}, tableHeights: {} };
  
      settings.page.closedTables = undefined;
      settings.page.tableHeights = undefined;
  
      component.saveUserSettingsNonDefaults();
  
      tableTrades.isVisible = false;
      settings.page.closedTables = {};
      settings.page.closedTables[TableType.trades] = true;
      component.saveUserSettingsNonDefaults();
  
      settings.page.tableHeights = {};
      settings.page.tableHeights[TableType.trades] = "1px";
      component.saveUserSettingsNonDefaults();
    });
  
    it("resizeObserverCallback", () => {
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      let tableTrades = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);      
      if (!tableTrades.containerDiv) {
        tableTrades.containerDiv = document.createElement("div");
        tableTrades.containerDiv.id = tableTrades.containerDivId;
      }
  
      let entry = { target: tableTrades.containerDiv } as unknown as ResizeObserverEntry;
      let entries: ResizeObserverEntry[] = [entry];
      component.resizeObserverCallback(entries);
      tableTrades.containerDiv.style.height = "1000px";
      component.resizeObserverCallback(entries);
    });
  
     
    it("copyFromItemRow", () => {
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      let table = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);      

      table.items = trades.map(item => new LabEqItemRow(TableType.trades, item, true));
      let row0 = table.items[0];
      let row1 = table.items[1];
  
      component.copyFromItemRow(row0, row1);
    });

    });


    it('should create crews columns', () => {
      const cols = LabEqItemRow.createTableColumnInfos(TableType.crews, "code", "name", "lastmodified")
      expect(cols.length).toEqual(3);
    });

    it('should create rateTables table', () => {
        const cols = LabEqItemRow.createTableColumnInfos(TableType.rateTables, "code", "name", "lastmodified")
        expect(cols.length).toEqual(2);
    });

    it('should create blends table', () => {
        const cols = LabEqItemRow.createTableColumnInfos(TableType.blends, "code", "name", "lastmodified")
        expect(cols.length).toEqual(2);
    });
    
    it('should check create button status', () => {
        component.disableTableCreateButton(true);
        expect(component.disableCreateButton).toBe(true);
    
        component.disableTableCreateButton(false);
        expect(component.disableCreateButton).toBe(false);
    });

    it("the table size should be saved in user settings on component destroy",()=>{
        component.table.isResizable = true;
        component.table.containerDivHeight = "290px";
        const userAppSettings  = TestBed.inject(UserAppSettingManager);
        const spy = spyOn(userAppSettings,'setSettingByKeys');
        component.ngOnDestroy();
        expect(spy).toHaveBeenCalled();
    })
});