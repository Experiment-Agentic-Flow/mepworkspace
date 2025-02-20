import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { StateService } from "../../../application-services/state.service";
import { UnitEditorComponent, UnitCustomEditor } from './unit-editor.component';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UiCommonModule, UnitSearchProvider, SuggestionSelection, UnitSearchType } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@ngneat/transloco';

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
            ],
            declarations: [UnitEditorComponent],
            providers: [
                { provide: Store },
                { provide: StateService, useFactory: () => stateServiceStub }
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
        const units: UnitDto[] = [];
        let unit = new UnitDto();
        unit.id = "1";
        unit.name = "Feet";
        unit.code = "ft";
        unit.aliasCodes = "FT";
        units.push(unit);

        unit = new UnitDto();
        unit.id = "2";
        unit.name = "Meters";
        unit.code = "m";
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
        const v = new UnitDto();
        v.code = 'sqft';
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
