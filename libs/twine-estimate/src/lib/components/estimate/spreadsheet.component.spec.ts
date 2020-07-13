import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from "@angular/material/icon";
import { StoreModule, Store } from '@ngrx/store';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Key, DataType } from '@grapecity/wijmo';
import { CellRange, SelectionMode } from "@grapecity/wijmo.grid";
import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
import { of } from 'rxjs';

import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { SpreadsheetComponent } from './spreadsheet.component';
import { ViewInfo, ViewSettingsDto, ViewColumnInfo } from './spreadsheet/view/ViewInfo';
//import { ViewRow } from './spreadsheet/view/ViewRow';
// TODO: Find a way not to use these two
import { EstimateItem } from './spreadsheet/data/EstimateItem';
import { Estimate } from "./spreadsheet/data/Estimate";
import { InsertColumnComponent } from './insert-column/insert-column.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

describe(SpreadsheetComponent.name, () => {
    let component: SpreadsheetComponent;
    let fixture: ComponentFixture<SpreadsheetComponent>;

    beforeEach(async(() => {
        const appSettingsFacadeStub = <any>{
            get userAppData$() {
              return of({value: {settings: {"Views": new ViewSettingsDto()}}});
            },
            saveUserAppSettings: () => { }
          };

        TestBed.configureTestingModule({
            imports: [
                MatIconModule,
                RouterTestingModule,
                TwineCommonModule,
                StoreModule.forRoot({}),
                TranslocoTestingModule
            ],
            declarations: [
                SpreadsheetComponent, InsertColumnComponent,
                WjMenu, WjContextMenu, WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate
            ],
            providers: [
                { provide: Store },
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
       fixture = TestBed.createComponent(SpreadsheetComponent);
       component = fixture.componentInstance;
       fixture.detectChanges();
    });

    it('should create', () => {
       expect(component).toBeTruthy();
       expect(component.flexGrid).toBeDefined();
       expect(component.selectionMode).toBe(SelectionMode.MultiRange);
    });

//   it('can resolve binding', () => {
//     expect(component.bindingResolver(undefined, "ItemDescription")).toBeUndefined();

//     const item = { ItemDescription: "Item 1", TakeoffQuantity: 1, Unit: "sqft"} as EstimateItem;
//     expect(component.bindingResolver(item, "ItemDescription")).toBe(item.ItemDescription);
//   });

    it('columnHeaderBackgroundColor', () => {
        component.flexGrid.selection = new CellRange(0, 2, 0, 2);
        expect(component.columnHeaderBackgroundColor(2)).toBe("#DDDDDD");
        expect(component.columnHeaderBackgroundColor(3)).toBe("#EEEEEE");
    });

    it('should hide and unhide column to left', () => {
        // Set up some columns (w/o logic similar to EC.gotEstimate)
        setupViewColumns();
        expect(component.columnIsLastVisible(viewColumns.length - 1)).toBeTruthy();
        // Use cmd executer to increase coverage
        expect(component.commandExecuter.queryHideColumn(undefined)).toBeTruthy();
    
        component.commandExecuter.executeHideColumn(2);
        expect(component.viewState.viewStateColumns.columns[2].hidden).toBe(true);
    
        expect(component.commandExecuter.queryUnhideColumnLeft(undefined, 3)).toBeTruthy();
        component.unhideColumnLeft(3);
        expect(component.viewState.viewStateColumns.columns[2].hidden).toBe(false);
    
        component.commandExecuter.executeHideColumn(2);
        expect(component.commandExecuter.executeUnhideColumnLeft(3)).toBeTruthy();
    });

    it('should hide and unhide column to right', () => {
        setupViewColumns();
        component.viewState.viewStateColumns.hideColumn(2);
        expect(component.viewState.viewStateColumns.columns[2].hidden).toBe(true);
        expect(component.columnToRightIsHidden(1)).toBeTruthy();
    
        expect(component.commandExecuter.queryUnhideColumnRight(undefined, 1)).toBeTruthy();
        component.commandExecuter.executeUnhideColumnRight(1);
        expect(component.viewState.viewStateColumns.columns[2].hidden).toBe(false);
    });

    it('remove column', () => {
        setupViewColumns();
        expect(component.commandExecuter.queryRemoveColumn(undefined)).toBeTruthy();
    
        component.commandExecuter.executeRemoveColumn(1);
        expect(component.viewState.getViewInfo().columns.length).toBe(3);
        expect(component.viewState.getViewInfo().columns[1].fieldName).toBe("takeoffQuantity");
    });

    it('onMouseEnterColumnHeader', () => {
        setupViewColumns();
        let column2 = viewColumns[1];
        component.onMouseEnterColumnHeader(column2.fieldName);
        expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);
            
        component.onMouseLeaveColumnHeader(column2.fieldName);
        expect(this.hoveringColumnFieldName).toBeFalsy;
    });

    it('is hovering', () => {
        setupViewColumns();
        let column2 = viewColumns[1];
        component.onMouseEnterColumnHeader(column2.fieldName);
        expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);
        expect(component.isHovering(column2.fieldName)).toBeTruthy;
    });

    it('should click menu item', () => {
        const sender = component.ctxMenu;
        sender.selectedIndex = 0;
        fixture.detectChanges();
        component.menuItemClicked(sender);
    });

    it('should click numpadEnter to enable edit mode', () => {        
        component.flexGrid.selection = new CellRange(0, 2, 0, 2);
        const startEditingSpy = spyOn(component.flexGrid, 'startEditing');
        component.onKeyDownGrid({code: 'NumpadEnter', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)                    
        expect(startEditingSpy).toHaveBeenCalled();
    });

    it('should delete the text in edit mode', () => {
        const clipboardDeleteSpy = spyOn(component, 'clipboardDelete');
        component.onKeyDownGrid({code: 'Delete'} as KeyboardEvent)                    
        expect(clipboardDeleteSpy).toHaveBeenCalled();
    })

    // Test coverage for now; testing row CRUD is more like integration test, w/ various underlying parts, all leading to the GRID!
    describe('Row management', () => {
        it('Navigate up/down', () => {
            expect(component.onKeyDownGrid({code: 'Delete', preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)).toBeUndefined();
            expect(component.onKeyDownGrid({code: 'KeyC', ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)).toBeUndefined();
            expect(component.onKeyDownGrid({code: 'KeyV', ctrlKey: true, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent)).toBeUndefined();

            component.onKeyUpCopy({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
            component.onKeyUpCopy({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);

            component.onKeyUpPaste({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
            component.onKeyUpPaste({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);

            component.onKeyUpDelete({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
            component.onKeyUpDelete({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
        });

        /* Not ready yet
        it('Delete, copy and paste w/ real rows', () => {
            setupViewColumns();
            component.initializeGrid();

            let estimate = new Estimate("test", "test");
            let estimateItems: EstimateItem[] = [];
      
            const numRows = 3;
            for (let i = 1; i <= numRows; i++) {
              let ei = new EstimateItem(estimate, "ei" + i);
              estimateItems.push(ei);
            }
      
            // Add 3 rows
            setupRows(estimateItems);
            expect(ViewRow.isDummyRow(component.flexGrid.rows[0])).toBeFalsy();
            expect(ViewRow.isEmptyBottomRow(component.flexGrid.rows[numRows])).toBeTruthy();
      
            // Select 1st row
            component.flexGrid.select(new CellRange(0, 0, 0, 3));
            //component.viewState.viewStateRows.selectRows(0, 0);
            expect(component.viewState.grid.getSelectedRows().length).toBe(1);
            expect(component.rowHeaderBackgroundColor(0)).toBe("#DDDDDD");
            expect(component.rowHeaderBackgroundColor(1)).toBe("#EEEEEE");
      
            // Delete 1st row
            expect(component.commandExecuter.queryClipboardDelete(undefined)).toBeTruthy();
            expect(component.commandExecuter.executeClipboardDelete()).toBeTruthy();
            expect(ViewRow.isDummyRow(component.flexGrid.rows[0])).toBeFalsy();
            expect(ViewRow.isEmptyBottomRow(component.flexGrid.rows[numRows - 1])).toBeTruthy();
            //expect(component.viewState.viewStateRows.rowCount).toBe(numRows - 1);
      
            // Select 2 rows 
            component.viewState.viewStateRows.selectRows(0, 1);
            expect(component.commandExecuter.queryClipboardCopy(undefined)).toBeTruthy();
            expect(component.commandExecuter.executeClipboardCopy()).toBeTruthy();
      
            // Then paste them
            expect(component.commandExecuter.queryClipboardPaste(undefined)).toBeTruthy();
            expect(component.commandExecuter.executeClipboardPaste()).toBeTruthy();
            //expect(component.viewState.viewStateRows.rowCount).toBe(numRows+1);
        });

        function setupRows(estimateItems: EstimateItem[]) {
            component.flexGrid.rows.beginUpdate();
            component.flexGrid.rows.clear();

            estimateItems.forEach(ei => {
                let row = new ViewRow(ei);
                component.flexGrid.rows.push(row);
            });

            let row = ViewRow.createEmptyBottomRow();
            component.flexGrid.rows.push(row);

            for (let rowIndex = estimateItems.length; rowIndex < component.numberOfPaddingRows; ++rowIndex) {
                let row = ViewRow.createPaddingRow();
                component.flexGrid.rows.push(row);
            }

            component.flexGrid.rows.endUpdate();
            fixture.detectChanges();
        }*/
    });

    it('showInsertColumnModal', () => {
        const spy1 = spyOn(component.insertColumnModal, 'show');
        component.showInsertColumnModal();
        expect(spy1).toHaveBeenCalled();
    });

    // Helpers
    function setupViewColumns() {
        let column1 = new ViewColumnInfo("code", "Code", DataType.String);
        let column2 = new ViewColumnInfo("description", "Description", DataType.String);
        let column3 = new ViewColumnInfo("takeoffQuantity", "Qty", DataType.Number);
        let column4 = new ViewColumnInfo("takeoffUnit", "Unit", DataType.String);

        view = component.viewState.getViewInfo();
        viewColumns = view.columns = [column1, column2, column3, column4];
        fixture.detectChanges();

        expect(component.flexGrid.columns.length).toBe(viewColumns.length)
    }

    // Shortcuts
    let view: ViewInfo;
    let viewColumns: ViewColumnInfo[];
});
