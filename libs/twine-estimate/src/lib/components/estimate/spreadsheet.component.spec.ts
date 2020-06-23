import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from "@angular/material/icon";
import { of } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';

import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { SpreadsheetComponent } from './spreadsheet.component';
import { ViewSettingsDto } from './spreadsheet/view/ViewInfo';
// import { EstimateItem } from './estimate.component';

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
                TranslocoTestingModule,
                TranslocoLocaleModule.init()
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
    });

//   it('can resolve binding', () => {
//     expect(component.bindingResolver(undefined, "ItemDescription")).toBeUndefined();

//     const item = { ItemDescription: "Item 1", TakeoffQuantity: 1, Unit: "sqft"} as EstimateItem;
//     expect(component.bindingResolver(item, "ItemDescription")).toBe(item.ItemDescription);
//   });
});
