import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { UnitEditorComponent, UnitCustomEditor } from './unit-editor.component';
import { UiCommonModule, UnitSearchProvider, SuggestionSelection, UnitSearchType, StateService } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe(UnitEditorComponent.name, () => {
    let component: UnitEditorComponent;
    let fixture: ComponentFixture<UnitEditorComponent>;

    beforeEach(async() => {
        const stateServiceStub = <any>{
            get userSettings$() {
              return of({value: { views: { pinnedViews: [], userViews: [], defaultViewId: "" }}});
            },
            saveUserSettings: () => { }
        };

        await TestBed.configureTestingModule({
            imports: [
                UiCommonModule,
                StoreModule.forRoot({}),
                TranslocoTestingModule.forRoot({
                    langs: { en: {} },
                    translocoConfig: {
                        availableLangs: ['en'],
                        defaultLang: 'en',
                    }
                }),
                UnitEditorComponent,
            ],
            providers: [
                { provide: Store },
                { provide: StateService, useFactory: () => stateServiceStub },
                provideZoneChangeDetection()
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(UnitEditorComponent);
        component = fixture.componentInstance;
        //component.viewState = new TestSpreadsheetViewState();
        component.fieldName = "takeoffUnit";
        component.dataItem = {id: "id1", code: "code", takeoffUnit: "sqft"} as {id: string };

        const unitEditor = new UnitCustomEditor();
        component.customEditor = unitEditor;
        unitEditor.dataTypeId = '123-45-678';
        unitEditor.translations = {};

        const provider = new UnitSearchProvider();
        unitEditor.unitSearchProvider = provider;
        const units = [];
        let unit = {id: "1", name: "Feet", code: "ft", aliasCodes: "FT"};
        units.push(unit);

        unit = { id: "2", name: "Meters", code: "m", aliasCodes: "M"};
        units.push(unit);

        provider.setItems(units);
        provider.reloadSuggestions();

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
        expect(component.unitLogic.value).toBe('sqft');
    });

    it('should not allow undefined values', () => {
        component.customEditor = undefined;
        expect(component.customEditor).toBeUndefined();

        expect(component.placeHolder).toBeUndefined();
      })

    it('should handle unit', () => {
        const selected = new SuggestionSelection();
        const v = {code: 'sqft'};
        selected.suggestion = new UnitSearchType(v, v.code);
        component.onSuggestionSelected(selected);

        fixture.detectChanges();
        expect(component.unitLogic.value).toBe('sqft');

        component.unitLogic.value = '';
        component.onSuggestionEntered(undefined);
        fixture.detectChanges();

        component.unitLogic.value = 'sqftt';
        component.onSuggestionEntered(undefined);
        fixture.detectChanges();
        expect(component.unitLogic.hasError).toBeTruthy();
    });
});
