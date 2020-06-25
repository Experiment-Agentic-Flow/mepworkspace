import { async, ComponentFixture, TestBed } from '@angular/core/testing';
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
import { ViewInfoKeys, ViewInfo, ViewInfoType, ViewOperationData, ViewSettingsDto, ViewColumnInfo } from './spreadsheet/view/ViewInfo';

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
                StoreModule.forRoot({}),
                TranslocoTestingModule
            ],
            declarations: [
                SpreadsheetComponent,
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
        // This is 1 way to have some columns, w/o logic similar to EC.gotEstimate
        setupView();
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
        setupView();
        component.viewState.viewStateColumns.hideColumn(2);
        expect(component.viewState.viewStateColumns.columns[2].hidden).toBe(true);
        expect(component.columnToRightIsHidden(1)).toBeTruthy();
    
        expect(component.commandExecuter.queryUnhideColumnRight(undefined, 1)).toBeTruthy();
        component.commandExecuter.executeUnhideColumnRight(1);
        expect(component.viewState.viewStateColumns.columns[2].hidden).toBe(false);
    });

    it('remove column', () => {
        setupView();
        expect(component.commandExecuter.queryRemoveColumn(undefined)).toBeTruthy();
    
        component.commandExecuter.executeRemoveColumn(1);
        expect(component.viewState.getViewInfo().columns.length).toBe(3);
        expect(component.viewState.getViewInfo().columns[1].fieldName).toBe("takeoffQuantity");
    });

    it('onMouseEnterColumnHeader', () => {
        setupView();
        let column2 = viewColumns[1];
        component.onMouseEnterColumnHeader(column2.fieldName);
        expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);
            
        component.onMouseLeaveColumnHeader(column2.fieldName);
        expect(this.hoveringColumnFieldName).toBeFalsy;
    });

    it('is hovering', () => {
        setupView();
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
    })

    // Helpers
    function setupView() {
        let column1 = new ViewColumnInfo("code", "Code", DataType.String);
        let column2 = new ViewColumnInfo("description", "Description", DataType.String);
        let column3 = new ViewColumnInfo("takeoffQuantity", "Qty", DataType.Number);
        let column4 = new ViewColumnInfo("takeoffUnit", "Unit", DataType.String);

        view = component.viewState.getViewInfo();
        viewColumns = view.columns = [column1, column2, column3, column4];
    }

    let view: ViewInfo;
    let viewColumns: ViewColumnInfo[];
});
