import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MoreKeys, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, TableComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableComponent } from './labeq-db-table.component';
import { LabEqDbTableDefinition, TableId } from '../../models/tablels';
import { LabEquipHelper } from '../../utils/table.helper';
import { LabEqItem, LabEqItemRow } from '../../models/labeqitemrow';
import { MockComponent } from 'ng-mocks';
import { LabEqTradeDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';


describe('LabEqDbTableComponent', () => {
    let component: LabEqDbTableComponent;
    let fixture: ComponentFixture<LabEqDbTableComponent>;

    const snackBarServiceStub = <any>{
        show() { },
        clearEntry() { }
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            declarations: [
                LabEqDbTableComponent,
            ],
            imports: [
                UtilsCommonModule,
                UiCommonModule,
                FormsModule,
                HttpClientModule,
                TranslocoTestingModule,
                TranslocoLocaleModule.init(),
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
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqDbTableComponent);
        component = fixture.componentInstance;
        const snackbarServiceStub = TestBed.inject(SnackbarService);
        const translocoServiceStub = TestBed.inject(TranslocoService);

        const databaseTable = new LabEqDbTableDefinition(TableId.databases, LabEquipHelper.createTableColumnInfos(TableId.databases, "codeLabel", "nameLabel", "lastModifiedLabel"), translocoServiceStub, snackbarServiceStub);

        component.table = databaseTable;
        component.tableType = TableId.databases;
        component.items = of([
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
        ]);
        databaseTable.selectedId = "item2";


        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('onTextEditChanged', () => {
        it('should emit createItem', () => {
            const spy = spyOn(component.createItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1'
                    },
                    isNewItem: true
                },
                fieldName: 'name',
                newValue: 'test-item-updated'
            };
            component.onTextEditChanged(eventOrg);
            expect(spy).toHaveBeenCalled();
        });

        it('should emit updateItem', () => {
            const spy = spyOn(component.updateItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: 'c1'
                    },
                    isNewItem: false
                },
                fieldName: 'name',
                newValue: 'test-item-updated'
            };
            component.onTextEditChanged(eventOrg);
            expect(spy).toHaveBeenCalled();
        });

        it('should not emit createItem or updateItem when code is empty', () => {
            const updateItemSpy = spyOn(component.updateItem, 'emit');
            const createItemSpy = spyOn(component.createItem, 'emit');
            const eventOrg = <any>{
                row: <LabEqItemRow>{
                    labEqItem: <LabEqItem>{
                        id: 'item1',
                        name: 'test-item',
                        code: ''
                    },
                    isNewItem: true,
                    code: '',
                    codeLogic: <any>{
                        errorCode: ''
                    }
                },
                fieldName: 'name',
                newValue: 'test-item'

            };
            component.table.hasCodeField = true;
            component.onTextEditChanged(eventOrg);
            expect(updateItemSpy).not.toHaveBeenCalled();
            expect(createItemSpy).not.toHaveBeenCalled();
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
            const spy = spyOn(component.selectedId, 'emit');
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
                row: component.table.items[1] as LabEqItem,
                menuItem: MoreKeys.Up
            };
            component.table.selectedId = 'item2';
            component.invokeCommandOnRow(eventOrg);
            expect(component.table.selectedId).toBe("item1");
        });

        it('should change selectedId of table when Down', () => {
            const eventOrg = <any>{
                row: component.table.items[0] as LabEqItem,
                menuItem: MoreKeys.Down
            };
            component.table.selectedId = 'item1';
            component.invokeCommandOnRow(eventOrg);
            expect(component.table.selectedId).toBe("item2");
        });
    });

    describe('createLabEqItemRow', () => {
        it('should create LabEqItemRow for trades', () => {
            const result = component.createLabEqItemRow(TableId.trades);
            expect(result).toBeInstanceOf(LabEqItemRow);
        });
        it('should create LabEqItemRow for crews', () => {
            const result = component.createLabEqItemRow(TableId.crews);
            expect(result).toBeInstanceOf(LabEqItemRow);
        });
        it('should create LabEqItemRow for databases', () => {
            const result = component.createLabEqItemRow(TableId.databases);
            expect(result).toBeInstanceOf(LabEqItemRow);
        });
        it('should create LabEqItemRow for rateTables', () => {
            const result = component.createLabEqItemRow(TableId.rateTables);
            expect(result).toBeInstanceOf(LabEqItemRow);
        });
        it('should create LabEqItemRow for blends', () => {
            const result = component.createLabEqItemRow(TableId.blends);
            expect(result).toBeInstanceOf(LabEqItemRow);
        });

        it('should snackbar for non database items', () => {
            const snackbarSpy = spyOn(component, 'showSnackbar');
            component.isNewLabEqDb = true;
            component.showHeaderCard = true;

            const result = component.createLabEqItemRow(TableId.blends);
            expect(result).toBeUndefined();

            expect(snackbarSpy).toHaveBeenCalled();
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
            expect(item.id).toBe('item1');
        });

        it('should call lastModified setter', () => {
            const item = component.table.items[0];
            const date = new Date();
            item.lastModified = date;
            expect(item.lastModified).toBe(date);
        });
    });


    describe('deleteSucceeded', () => {
        it('should assign next item as selectedId', () => {
            const item = component.table.items[1];
            component.deleteSucceeded(item);
            expect(component.table.selectedId).toBe("item3");
        });

        it('should assign previous item as selectedId', () => {
            const item = component.table.items[2];
            component.deleteSucceeded(item);
            expect(component.table.selectedId).toBe("item2");
        });
    });

    describe('selectedRow', () => {
        it('should set selectedRow on RowClick', () => {
            const item = component.table.items[1];
            const eventArg = <any>{ row: item, textInputFieldName: 'name' };

            component.onRowClick(eventArg);
            expect(component.table.selectedRow).toBe(item);
        });

        it('should set selectedRow on onRowDoubleClick', () => {
            const item = component.table.items[2];
            const eventArg = <any>{ row: item };

            component.onRowDoubleClick(eventArg);
            expect(component.table.selectedRow).toBe(item);
        });


        it('should set selectedId as undefined on onNonRowClick', () => {
            const item = component.table.items[2];
            const eventArg = <any>{ row: item };

            component.onNonRowClick(eventArg);
            expect(component.table.selectedId).toBeUndefined();
        });
    });

    //TODO: This need to revisit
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

        row0.isNewItem = true;
        result = component.validateFieldChange(row0, "code", " ");
        expect(result.errorCode).toBeFalsy();

        row0.isNewItem = false;
        result = component.validateFieldChange(row0, "code", " ");
        expect(result.errorCode).toBeTruthy();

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
});