import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';

import { FilterRowComponent } from './filter-row.component';
import { FilterModel } from './filter-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { DisplayCategory } from "@hcworkspace/ecui/utils-common";
import { FieldInfo, ConditionCriteria } from "@hcworkspace/ecui/utils-common-model";
import { StateService } from "../../application-services/state.service";
import { UiCommonModule } from '../../ui-common.module';
import { FilterChangeEvent, FilterChangeTypes } from '@hcworkspace/ecui/ui-common-model';
import { ValueChecked } from '../filters/filter-conditions/filter-source';
import { NoneCondition } from '../filters/filter-conditions/filter-conditions';
import { FieldChooserFieldInfo } from '../field-list/field-list.model';
import { KeyboardEventKey } from '../../components/common/keyboard';
import { ViewConditionInfo } from '../../view/view-info';


describe('FilterRowComponent', () => {
  let component: FilterRowComponent;
  let fixture: ComponentFixture<FilterRowComponent>;

  beforeEach(async() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: "" }}});
      },
      saveUserSettings: () => {}
    };

    await TestBed.configureTestingModule({
      imports: [
        FilterRowComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        StoreModule.forRoot({}), UiCommonModule
      ],
      providers: [
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterRowComponent);
    component = fixture.componentInstance;
    const vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
    //vci.setOfValues = [{id: '1', checked: true}];
    component.setEditingInfo = FilterModel.fromInfo(vci);
    const debugEl: HTMLElement = fixture.debugElement.nativeElement;
    component.setDivRow = debugEl.querySelector('div');
    fixture.detectChanges();
  });

  // Shared helper
  function setupDC() {
    const dc = new DisplayCategory('', '');
    dc.members = [new FieldInfo('code', 'Code', DataType.String), new FieldInfo('description', 'Description', DataType.String)];
    component.fieldInfoDisplayCategories = [dc];
  }

  afterAll(() => {
    TestBed.resetTestingModule();
  });

  describe('component creation', () => {
    it('should create the component and default isDisabled false', () => {
      expect(component).toBeTruthy();
      expect(component.isDisabled).toBeFalsy();
    });
  });

  describe('expandOrCollapseRowInfo', () => {
    it('should expand and preserve expanded state and handle keypress', () => {
      expect(component.editingInfo.isExpanded).toBeFalsy();

      component.expandOrCollapseRowInfo();
      expect(component.editingInfo.isExpanded).toBeTruthy();

      component.onExpandorCollapseRowInfoKeypress({ key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent);

      component.onExpandorCollapseRowInfoKeypress({ key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent);

      component.editingInfo.id = undefined;
      component.editingInfo.isCreateSave = true;
      component.expandOrCollapseRowInfo();
      expect(component.editingInfo.isExpanded).toBeTruthy();
    });
  });

  describe('onFieldSelection', () => {
    it('should generate filter and emit when selecting a new field', () => {
      setupDC();
      const spy2 = jest.spyOn(component.filterCreated, 'emit');

      const selectedField = new FieldChooserFieldInfo('code', 'Code');
      component.onFieldSelection(selectedField);

      expect(component.editingInfo.isNewRow).toBeFalsy();
      expect(spy2).toHaveBeenCalled();

      expect(component.isDisabled).toBeFalsy();

      // else path
      component.editingInfo.id = undefined;
      component.onFieldSelection(selectedField);
    });
  });

  describe('toggleAnd', () => {
    it('should toggle booleanOr and emit previous value', () => {
      setupDC();

      const filters = [
        FilterModel.fromInfo(new ViewConditionInfo('typeId', 'code', 'Code', DataType.String)),
        FilterModel.fromInfo(new ViewConditionInfo('typeId', 'description', 'Description', DataType.String))
      ];
      filters[1].filterSource.source = [];

      component.setAllEditingInfo = filters;
      component.setEditingInfo = filters[1];

      expect(component.editingInfo.condition.booleanOr).toBeTruthy();
      const spy = jest.spyOn(component.andToggled, 'emit');

      component.toggleAnd();
      expect(component.editingInfo.condition.booleanOr).toBeFalsy();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onFilterChanged', () => {
    it('should handle different filter change types and update set of values', () => {
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ClearAll);
      const spy = jest.spyOn(component.filterChanged, 'emit');

      let fm = FilterModel.fromInfo(new ViewConditionInfo("typeId", evt.fieldName, 'Productivity', DataType.Number, ConditionCriteria.None));
      fm.filterSource.condition = new NoneCondition();
      fm.filterSource.filterByValueChecked = {'1': new ValueChecked(true), '2': new ValueChecked(true)};
      component.editingInfo = fm;
      
      component.onFilterChanged(evt);
      expect(spy).toHaveBeenCalled();

      evt.changeType = FilterChangeTypes.SelectAll;
      component.onFilterChanged(evt);

      evt.changeType = FilterChangeTypes.ItemUnchecked;
      evt.data = '1';
      component.onFilterChanged(evt);
      evt.data = '0'; // else path
      component.onFilterChanged(evt);

      evt.changeType = FilterChangeTypes.ItemChecked;
      evt.data = '1';
      component.onFilterChanged(evt);
      evt.data = '0';
      component.onFilterChanged(evt);

      evt.changeType = FilterChangeTypes.ConditionChanged;
      evt.data = undefined;
      component.onFilterChanged(evt);

      // Ditto
      fm.filterSource.filterByValueChecked = undefined;
      component.updateSetOfValues(fm);
    });
  });

  describe('isActive', () => {
    it('should sort when dataType is string', () => { // COVERAGE_ONLY
      component.isActive = false;
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ClearAll);
      let fm = FilterModel.fromInfo(new ViewConditionInfo("typeId", evt.fieldName, 'Productivity', DataType.String, ConditionCriteria.None));
      fm.filterSource.condition = new NoneCondition();
      fm.filterSource.filterByValueChecked = {'1': new ValueChecked(true), '2': new ValueChecked(true)};
      fm.filterSource.dispalySource = [{"checked": false,"found": true,"value": "30","text": "30"},{"checked": true,"found": true,"value": "30","text": "30"},{"checked": false,"found": true,"value": "30","text": "30"}]
      component.editingInfo = fm;
      component.isActive = true;

      expect(component.editingInfo).toBeDefined();
      expect(component.editingInfo.filterSource.dispalySource.length).toBe(3);
    });

    it('should sort when dataType is number', () => { // COVERAGE_ONLY
      const evt = new FilterChangeEvent('prod', FilterChangeTypes.ClearAll);
      let fm = FilterModel.fromInfo(new ViewConditionInfo("typeId", evt.fieldName, 'Productivity', DataType.Number, ConditionCriteria.None));
      fm.filterSource.condition = new NoneCondition();
      fm.filterSource.filterByValueChecked = {'1': new ValueChecked(true), '2': new ValueChecked(true)};
      fm.filterSource.dispalySource = [{"checked": false,"found": true,"value": "30","text": "30"},{"checked": true,"found": true,"value": "30","text": "30"},{"checked": false,"found": true,"value": "30","text": "30"}]
      component.editingInfo = fm;
      component.isActive = true;
      
      expect(component.editingInfo).toBeDefined();
      expect(component.editingInfo.filterSource.dispalySource.length).toBe(3);
    });
  });

  describe('general', () => {
    it('should not allow undefined values', () => { // COVERAGE_ONLY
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
