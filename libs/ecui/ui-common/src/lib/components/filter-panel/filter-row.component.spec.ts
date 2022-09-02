import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { of } from 'rxjs';

import { FilterRowComponent } from './filter-row.component';
import { FilterModel } from './filter-model';
import { DataType } from "@hcworkspace/ecui/utils-common";
import { DisplayCategory } from "@hcworkspace/ecui/utils-common";
import { FieldInfo, ConditionCriteria } from "@hcworkspace/ecui/utils-common";

import { UiCommonModule, FilterChangeEvent, FilterChangeTypes, FieldChooserFieldInfo, ValueChecked, NoneCondition, ViewSettingsDto, ViewConditionInfo } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';

describe('FilterRowComponent', () => {
  let component: FilterRowComponent;
  let fixture: ComponentFixture<FilterRowComponent>;

  beforeEach(waitForAsync(() => {
    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({ value: { settings: { Views: new ViewSettingsDto() } } });
      },
      saveUserAppSettings: () => {}
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({}), MatIconModule, UiCommonModule],
      declarations: [FilterRowComponent],
      providers: [
        { provide: Store },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
      ]
    }).compileComponents();
  }));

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

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.isDisabled).toBeFalsy();
  });

  it('should not allow undefined values', () => {
    component.setEditingInfo = undefined;
    component.setAllEditingInfo = undefined;
    component.setFieldListDropdownPanel = undefined;
    component.setDivRow = undefined;

    expect(component.setEditingInfo).toBeUndefined();
    expect(component.setAllEditingInfo).toBeUndefined();
    expect(component.setFieldListDropdownPanel).toBeUndefined();
    expect(component.setDivRow).toBeUndefined();
  })

  it('can expand and collapse', () => {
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

  it('can select for new one', () => {
    setupDC();
    const spy2 = spyOn(component.filterCreated, 'emit');

    const selectedField = new FieldChooserFieldInfo('code', 'Code');
    component.onFieldSelection(selectedField);

    expect(component.editingInfo.isNewRow).toBeFalsy();
    expect(spy2).toHaveBeenCalled();

    expect(component.isDisabled).toBeFalsy();

    // else path
    component.editingInfo.id = undefined;
    component.onFieldSelection(selectedField);
  });

  it('can toggle and/or', () => {
    setupDC();

    const filters = [
      FilterModel.fromInfo(new ViewConditionInfo('typeId', 'code', 'Code', DataType.String)),
      FilterModel.fromInfo(new ViewConditionInfo('typeId', 'description', 'Description', DataType.String))
    ];
    filters[1].filterSource.source = [];

    component.setAllEditingInfo = filters;
    component.setEditingInfo = filters[1];

    expect(component.editingInfo.condition.booleanOr).toBeTruthy();
    const spy = spyOn(component.andToggled, 'emit');

    component.toggleAnd();
    expect(component.editingInfo.condition.booleanOr).toBeFalsy();
    expect(spy).toHaveBeenCalled();
  });

  function setupDC() {
    const dc = new DisplayCategory('', '');
    dc.members = [new FieldInfo('code', 'Code', DataType.String), new FieldInfo('description', 'Description', DataType.String)];
    component.fieldInfoDisplayCategories = [dc];
  }

  afterAll(() => {
    TestBed.resetTestingModule();
  });

  it('onFilterChanged', () => {
    const evt = new FilterChangeEvent('prod', FilterChangeTypes.ClearAll);
    const spy = spyOn(component.filterChanged, 'emit');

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
 
  it('sort - string datatype', () => {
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

  it('sort - number datatype', () => {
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
