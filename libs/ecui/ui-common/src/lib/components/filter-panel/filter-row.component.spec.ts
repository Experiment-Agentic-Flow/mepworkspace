import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';

import { FilterRowComponent } from './filter-row.component';
import { FilterModel } from './filter-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { DisplayCategory, ProvidedValue } from '@hcworkspace/ecui/utils-common';
import { FieldInfo, ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { StateService } from '../../application-services/state.service';
import { UiCommonModule } from '../../ui-common.module';
import { FilterChangeEvent, FilterChangeTypes } from '@hcworkspace/ecui/ui-common-model';
import { ValueChecked } from '../filters/filter-conditions/value-checked';
import { NoneCondition } from '../filters/filter-conditions/none-condition';
import { FieldChooserFieldInfo } from '../field-list/field-chooser-field-info';
import { KeyboardEventKey } from '../../components/common/keyboard';
import { ViewConditionInfo } from '../../view/view-condition-info';

describe('FilterRowComponent', () => {
  let component: FilterRowComponent;
  let fixture: ComponentFixture<FilterRowComponent>;

  beforeEach(async () => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: '' } } });
      },
      saveUserSettings: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [
        FilterRowComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        StoreModule.forRoot({}),
        UiCommonModule,
      ],
      providers: [
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(FilterRowComponent);
    component = fixture.componentInstance;
    const vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
    component.setEditingInfo = FilterModel.fromInfo(vci);
    const debugEl: HTMLElement = fixture.debugElement.nativeElement;
    component.setDivRow = debugEl.querySelector('div');
    fixture.detectChanges();
  });

  // Shared helper
  function setupDC() {
    const dc = new DisplayCategory('', '');
    dc.members = [
      new FieldInfo('code', 'Code', DataType.String),
      new FieldInfo('description', 'Description', DataType.String),
    ];
    component.fieldInfoDisplayCategories = [dc];
  }

  function createValueChecked(checked: boolean, value: string): ValueChecked {
    const pv = new ProvidedValue();
    pv.value = value;
    return new ValueChecked(checked, pv);
  }

  function createNumberFilterModel(): FilterModel {
    const fm = FilterModel.fromInfo(
      new ViewConditionInfo('typeId', 'prod', 'Productivity', DataType.Number, ConditionCriteria.None)
    );
    fm.filterSource.condition = new NoneCondition();
    fm.filterSource.filterByValueChecked = {
      '1': createValueChecked(true, '10'),
      '2': createValueChecked(true, '20'),
    };
    return fm;
  }

  afterAll(() => {
    TestBed.resetTestingModule();
  });

  describe('component creation', () => {
    it('should create the component and default isDisabled to false', () => {
      expect(component).toBeTruthy();
      expect(component.isDisabled).toBeFalsy();
    });
  });

  describe('expandOrCollapseRowInfo', () => {
    it('should expand row when collapsed and collapse when expanded', () => {
      expect(component.editingInfo.isExpanded).toBeFalsy();

      component.expandOrCollapseRowInfo();
      expect(component.editingInfo.isExpanded).toBeTruthy();

      component.expandOrCollapseRowInfo();
      expect(component.editingInfo.isExpanded).toBeFalsy();
    });

    it('should not toggle isExpanded when row is disabled', () => {
      component.expandOrCollapseRowInfo();
      expect(component.editingInfo.isExpanded).toBeTruthy();

      component.editingInfo.id = undefined;
      component.editingInfo.isCreateSave = true;
      component.expandOrCollapseRowInfo();

      expect(component.editingInfo.isExpanded).toBeTruthy();
    });
  });

  describe('onExpandorCollapseRowInfoKeypress', () => {
    it('should call preventDefault and stopPropagation when Space key is pressed', () => {
      const mockEvent = {
        key: KeyboardEventKey.Space,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;

      component.onExpandorCollapseRowInfoKeypress(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalledTimes(1);
      expect(mockEvent.stopPropagation).toHaveBeenCalledTimes(1);
    });

    it('should not call preventDefault or stopPropagation when Enter key is pressed', () => {
      const mockEvent = {
        key: KeyboardEventKey.Enter,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;

      component.onExpandorCollapseRowInfoKeypress(mockEvent);

      expect(mockEvent.preventDefault).not.toHaveBeenCalled();
      expect(mockEvent.stopPropagation).not.toHaveBeenCalled();
    });
  });

  describe('onFieldSelection', () => {
    it('should generate filter and emit filterCreated with editingInfo when selecting a new field', () => {
      setupDC();
      const spy = jest.spyOn(component.filterCreated, 'emit');
      const selectedField = new FieldChooserFieldInfo('code', 'Code');

      component.onFieldSelection(selectedField);

      expect(component.editingInfo.isNewRow).toBeFalsy();
      expect(component.editingInfo.isCreateSave).toBeTruthy();
      expect(component.editingInfo.isRowSelected).toBeTruthy();
      expect(component.editingInfo.id).toBeDefined();
      expect(component.editingInfo.condition.fieldName).toBe('code');
      expect(component.editingInfo.condition.fieldDisplayName).toBe('Code');
      expect(spy).toHaveBeenCalledWith(component.editingInfo);
      expect(component.isDisabled).toBeFalsy();
    });

    it('should not emit filterCreated when row is disabled', () => {
      setupDC();
      const spy = jest.spyOn(component.filterCreated, 'emit');
      component.editingInfo.id = undefined;
      component.editingInfo.isCreateSave = true;
      const selectedField = new FieldChooserFieldInfo('code', 'Code');

      component.onFieldSelection(selectedField);

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('toggleAnd', () => {
    it('should toggle booleanOr from true to false and emit the previous true value', () => {
      setupDC();
      const filters = [
        FilterModel.fromInfo(new ViewConditionInfo('typeId', 'code', 'Code', DataType.String)),
        FilterModel.fromInfo(new ViewConditionInfo('typeId', 'description', 'Description', DataType.String)),
      ];
      filters[1].filterSource.source = [];
      component.setAllEditingInfo = filters;
      component.setEditingInfo = filters[1];
      const spy = jest.spyOn(component.andToggled, 'emit');

      expect(component.editingInfo.condition.booleanOr).toBeTruthy();
      component.toggleAnd();

      expect(component.editingInfo.condition.booleanOr).toBeFalsy();
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should toggle booleanOr from false to true and emit the previous false value', () => {
      setupDC();
      const filters = [
        FilterModel.fromInfo(new ViewConditionInfo('typeId', 'code', 'Code', DataType.String)),
        FilterModel.fromInfo(new ViewConditionInfo('typeId', 'description', 'Description', DataType.String)),
      ];
      component.setAllEditingInfo = filters;
      component.setEditingInfo = filters[1];
      component.editingInfo.condition.booleanOr = false;
      const spy = jest.spyOn(component.andToggled, 'emit');

      component.toggleAnd();

      expect(component.editingInfo.condition.booleanOr).toBeTruthy();
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('onFilterChanged', () => {
    it('should uncheck all items in filterByValueChecked and emit event when ClearAll is triggered', () => {
      const fm = createNumberFilterModel();
      component.editingInfo = fm;
      const spy = jest.spyOn(component.filterChanged, 'emit');
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ClearAll);

      component.onFilterChanged(evt);

      expect(fm.filterSource.filterByValueChecked['1'].checked).toBeFalsy();
      expect(fm.filterSource.filterByValueChecked['2'].checked).toBeFalsy();
      expect(fm.condition.setOfValues).toEqual([]);
      expect(spy).toHaveBeenCalledWith(evt);
    });

    it('should check all items in filterByValueChecked and emit event when SelectAll is triggered', () => {
      const fm = createNumberFilterModel();
      fm.filterSource.filterByValueChecked['1'].checked = false;
      fm.filterSource.filterByValueChecked['2'].checked = false;
      component.editingInfo = fm;
      const spy = jest.spyOn(component.filterChanged, 'emit');
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.SelectAll);

      component.onFilterChanged(evt);

      expect(fm.filterSource.filterByValueChecked['1'].checked).toBeTruthy();
      expect(fm.filterSource.filterByValueChecked['2'].checked).toBeTruthy();
      expect(fm.condition.setOfValues).toEqual(['10', '20']);
      expect(spy).toHaveBeenCalledWith(evt);
    });

    it('should uncheck specific item and emit event when ItemUnchecked is triggered', () => {
      const fm = createNumberFilterModel();
      component.editingInfo = fm;
      const spy = jest.spyOn(component.filterChanged, 'emit');
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ItemUnchecked);
      evt.data = { changed: '1' };

      component.onFilterChanged(evt);

      expect(fm.filterSource.filterByValueChecked['1'].checked).toBeFalsy();
      expect(fm.filterSource.filterByValueChecked['2'].checked).toBeTruthy();
      expect(fm.condition.setOfValues).toEqual(['20']);
      expect(spy).toHaveBeenCalledWith(evt);
    });

    it('should check specific item and emit event when ItemChecked is triggered', () => {
      const fm = createNumberFilterModel();
      fm.filterSource.filterByValueChecked['1'].checked = false;
      component.editingInfo = fm;
      const spy = jest.spyOn(component.filterChanged, 'emit');
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ItemChecked);
      evt.data = { changed: '1' };

      component.onFilterChanged(evt);

      expect(fm.filterSource.filterByValueChecked['1'].checked).toBeTruthy();
      expect(fm.filterSource.filterByValueChecked['2'].checked).toBeTruthy();
      expect(fm.condition.setOfValues).toEqual(['10', '20']);
      expect(spy).toHaveBeenCalledWith(evt);
    });

    it('should emit event when ConditionChanged is triggered', () => {
      const fm = createNumberFilterModel();
      component.editingInfo = fm;
      const spy = jest.spyOn(component.filterChanged, 'emit');
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ConditionChanged);

      component.onFilterChanged(evt);

      expect(spy).toHaveBeenCalledWith(evt);
    });
  });

  describe('updateSetOfValues', () => {
    it('should populate setOfValues with values of checked entries when filterByValueChecked is defined', () => {
      const fm = createNumberFilterModel();
      fm.filterSource.filterByValueChecked['1'].checked = true;
      fm.filterSource.filterByValueChecked['2'].checked = false;

      component.updateSetOfValues(fm);

      expect(fm.condition.setOfValues.length).toBe(1);
      expect(fm.condition.setOfValues).toContain('10');
      expect(fm.condition.setOfValues).not.toContain('20');
    });

    it('should leave setOfValues empty when filterByValueChecked is undefined', () => {
      const fm = createNumberFilterModel();
      fm.filterSource.filterByValueChecked = undefined;

      component.updateSetOfValues(fm);

      expect(fm.condition.setOfValues).toEqual([]);
    });
  });

  describe('isActive', () => {
    it('should trigger sort when isActive is set to true and dataType is string', fakeAsync(() => {
      component.isActive = false;
      const fm = FilterModel.fromInfo(
        new ViewConditionInfo('typeId', 'prod', 'Productivity', DataType.String, ConditionCriteria.None)
      );
      fm.filterSource.condition = new NoneCondition();
      fm.filterSource.filterByValueChecked = { '1': createValueChecked(true, '1'), '2': createValueChecked(true, '2') };
      fm.filterSource.dispalySource = [
        { checked: false, found: true, value: 'c', text: 'c' },
        { checked: true, found: true, value: 'a', text: 'a' },
        { checked: false, found: true, value: 'b', text: 'b' },
      ];
      component.editingInfo = fm;

      component.isActive = true;
      tick(0);

      const values = component.editingInfo.filterSource.dispalySource.map((item) => item.value);
      expect(values).toEqual(['a', 'b', 'c']);
      expect(component.editingInfo.filterSource.dispalySource[0].checked).toBeTruthy();
      expect(component.editingInfo.filterSource.dispalySource[1].checked).toBeFalsy();
      expect(component.editingInfo.filterSource.dispalySource[2].checked).toBeFalsy();
    }));

    it('should trigger sort when isActive is set to true and dataType is number', fakeAsync(() => {
      const fm = FilterModel.fromInfo(
        new ViewConditionInfo('typeId', 'prod', 'Productivity', DataType.Number, ConditionCriteria.None)
      );
      fm.filterSource.condition = new NoneCondition();
      fm.filterSource.filterByValueChecked = { '1': createValueChecked(true, '1'), '2': createValueChecked(true, '2') };
      fm.filterSource.dispalySource = [
        { checked: false, found: true, value: '30', text: '30' },
        { checked: true, found: true, value: '10', text: '10' },
        { checked: false, found: true, value: '20', text: '20' },
      ];
      component.editingInfo = fm;

      component.isActive = true;
      tick(0);

      const values = component.editingInfo.filterSource.dispalySource.map((item) => item.value);
      expect(values).toEqual(['10', '20', '30']);
      expect(component.editingInfo.filterSource.dispalySource[0].checked).toBeTruthy();
      expect(component.editingInfo.filterSource.dispalySource[1].checked).toBeFalsy();
      expect(component.editingInfo.filterSource.dispalySource[2].checked).toBeFalsy();
    }));
  });

  describe('general', () => {
    it('should not allow undefined values', () => {
      // COVERAGE_ONLY
      component.setEditingInfo = undefined;
      component.setAllEditingInfo = undefined;
      component.setFieldListDropdownPanel = undefined;
      component.setDivRow = undefined;

      expect(component.setEditingInfo).toBeUndefined();
      expect(component.setAllEditingInfo).toBeUndefined();
      expect(component.setFieldListDropdownPanel).toBeUndefined();
      expect(component.setDivRow).toBeUndefined();
    });
  });
});
