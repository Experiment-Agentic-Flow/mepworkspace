import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { StoreModule, Store } from '@ngrx/store';
import { UnitEditorComponent } from './unit-editor.component';
import { UnitCustomEditor } from './unit-custom-editor';
import {
  UiCommonModule,
  UnitSearchProvider,
  SuggestionSelection,
  UnitSearchType,
  StateService,
} from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('UnitEditorComponent', () => {
  let component: UnitEditorComponent;
  let fixture: ComponentFixture<UnitEditorComponent>;
  let stateServiceStub: any;

  beforeEach(async () => {
    jest.resetAllMocks();

    stateServiceStub = {
      get userSettings$() {
        return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: '' } } });
      },
      saveUserSettings: jest.fn(),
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
          },
        }),
        UnitEditorComponent,
      ],
      providers: [
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitEditorComponent);
    component = fixture.componentInstance;
    component.fieldName = 'takeoffUnit';
    component.dataItem = { id: 'id1', code: 'code', takeoffUnit: 'sqft' } as { id: string };

    const unitEditor = new UnitCustomEditor();
    component.customEditor = unitEditor;
    unitEditor.dataTypeId = '123-45-678';
    unitEditor.translations = {};

    const provider = new UnitSearchProvider();
    unitEditor.unitSearchProvider = provider;
    const units = [];
    let unit = { id: '1', name: 'Feet', code: 'ft', aliasCodes: 'FT' };
    units.push(unit);

    unit = { id: '2', name: 'Meters', code: 'm', aliasCodes: 'M' };
    units.push(unit);

    provider.setItems(units);
    provider.reloadSuggestions();

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create component and initialize unitLogic value from dataItem when created', () => {
      expect(component).toBeTruthy();
      expect(component.unitLogic.value).toBe('sqft');
      expect(component.searchProvider).toBeDefined();
      expect(component.unitLogic.showError).toBe(false);
    });
  });

  describe('placeHolder', () => {
    it('should return undefined when customEditor is undefined', () => {
      component.customEditor = undefined;
      expect(component.customEditor).toBeUndefined();
      expect(component.placeHolder).toBeUndefined();
    });

    it('should return the placeHolder translation when customEditor is defined with a translation', () => {
      component.customEditor.translations = { placeHolder: 'Enter unit here' };
      expect(component.placeHolder).toBe('Enter unit here');
    });
  });

  describe('onSuggestionSelected', () => {
    it('should update unitLogic value when suggestion is selected', () => {
      const selected = new SuggestionSelection();
      const v = { code: 'sqft' };
      selected.suggestion = new UnitSearchType(v, v.code);

      component.onSuggestionSelected(selected);
      fixture.detectChanges();

      expect(component.unitLogic.value).toBe('sqft');
    });

    it('should emit editEnded with SelectFromList method when selected value differs from current dataItem value', () => {
      const editEndedSpy = jest.spyOn(component.editEnded, 'emit');
      const selected = new SuggestionSelection();
      const v = { code: 'ft' };
      selected.suggestion = new UnitSearchType(v, v.code);

      component.onSuggestionSelected(selected);
      fixture.detectChanges();

      expect(component.unitLogic.value).toBe('ft');
      expect(editEndedSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'takeoffUnit',
          value: 'ft',
          method: ChangeMethod.SelectFromList,
          rectypeId: '123-45-678',
        })
      );
      expect(editEndedSpy).toHaveBeenCalledTimes(1);
    });

    it('should not emit editEnded when selected value is the same as current dataItem value', () => {
      const editEndedSpy = jest.spyOn(component.editEnded, 'emit');
      const selected = new SuggestionSelection();
      const v = { code: 'sqft' };
      selected.suggestion = new UnitSearchType(v, v.code);

      component.onSuggestionSelected(selected);
      fixture.detectChanges();

      expect(editEndedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSuggestionEntered', () => {
    it('should set errorCode to noMatchesFound and set hasError when entered value does not match any unit', () => {
      component.unitLogic.value = 'sqftt';
      component.onSuggestionEntered(undefined);
      fixture.detectChanges();

      expect(component.unitLogic.hasError).toBeTruthy();
      expect(component.unitLogic.errorCode).toBe('noMatchesFound');
    });

    it('should emit editEnded with CellEdit method and not set error when entered value is empty', () => {
      const editEndedSpy = jest.spyOn(component.editEnded, 'emit');
      component.unitLogic.value = '';
      component.onSuggestionEntered(undefined);
      fixture.detectChanges();

      expect(component.unitLogic.hasError).toBeFalsy();
      expect(editEndedSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldName: 'takeoffUnit',
          value: '',
          method: ChangeMethod.CellEdit,
          rectypeId: '123-45-678',
        })
      );
    });
  });

  describe('onDropdownChanged', () => {
    it('should update customEditor.showingDropdown and emit dropdownChanged when dropdown visibility changes', () => {
      const dropdownChangedSpy = jest.spyOn(component.dropdownChanged, 'emit');

      component.onDropdownChanged(true);
      expect(component.customEditor.showingDropdown).toBe(true);
      expect(dropdownChangedSpy).toHaveBeenCalledWith(true);

      component.onDropdownChanged(false);
      expect(component.customEditor.showingDropdown).toBe(false);
      expect(dropdownChangedSpy).toHaveBeenCalledWith(false);
    });
  });
});
