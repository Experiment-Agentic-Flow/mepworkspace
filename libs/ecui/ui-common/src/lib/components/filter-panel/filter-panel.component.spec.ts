import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { Guid } from 'guid-typescript';
import { DataType } from "@hcworkspace/ecui/utils-common";
import { FilterPanelComponent } from './filter-panel.component';
import { FilterRowComponent } from './filter-row.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { FilterModel } from './filter-model';
import { ValuesProvider } from '@hcworkspace/ecui/utils-common';
import { UiCommonModule, FilterSource, NoneCondition, FilterChangeTypes, ValueChecked, ViewConditionInfo, FilterChangeEvent } from '@hcworkspace/ecui/ui-common';
import { EstimateItemNotifier } from "@hcworkspace/ecui/shared/estimates/feature";

describe('FilterPanelComponent', () => {
  let component: FilterPanelComponent;
  let fixture: ComponentFixture<FilterPanelComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        UiCommonModule
      ],
      declarations: [FilterPanelComponent, FilterRowComponent],
      providers: [
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterPanelComponent);
    component = fixture.componentInstance;
    component.setDeleteSortedChip = undefined;

    component.setDeleteSortedChip = new FilterModel();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.hasNewRow).toBeFalsy();
    expect(component.filters.length).toBe(0);
  });

  it('addNewRow', () => {
    component.addNewRow();
    expect(component.hasNewRow).toBeTruthy();
    expect(component.filters.length).toBe(1);
    expect(component.filters[0].isExpanded).toBeTruthy();
    expect(component.filters[0].isRowSelected).toBeTruthy();
    expect(component.filters[0].condition).toBeDefined();
    expect(component.filters[0].filterSource).toBeDefined();

    component.addNewRow();
    expect(component.filters.length).toBe(1);

    component.isActive = true;
    expect(component.isActiveState).toBe(true);
    expect(component.filters.length).toBe(0);
  });

  it('updateRow', () => {
    component.isActive = false;
    component.addNewRow();

    const item = new FilterModel();
    item.condition = new ViewConditionInfo('1','name','Name',DataType.String);
    //component.updateRow(item);

    item.filterSource = new FilterSource('name','Name');
    item.filterSource.filterByValueChecked = {Name: new ValueChecked(true)};
    component.updateRow(item);
    const filter = component.filters[0];
    // component.isActive = true;
    expect(filter.id).toBeUndefined();
    // expect(component.isActiveState).toBe(true);
    // expect(component.filters.length).toBe(0);

    const spy1 = spyOn(component.conditionsUpdated, 'emit');
    const spy2 = spyOn(component.editingInfoAdded, 'emit');

    filter.id = Guid.create().toString();
    filter.filterSource = new FilterSource('name','Name');
    filter.filterSource.filterByValueChecked = {Name: new ValueChecked(false)};
    component.updateRow(filter);

    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();

    filter.filterSource.filterByValueChecked = undefined;
    component.updateRow(filter);

    filter.filterSource.condition = new NoneCondition();
    component.onFilterChanged(filter, new FilterChangeEvent(filter.filterSource.columnName, FilterChangeTypes.ClearAll));
  });

  it('setAllViewConditionInfo', () => {
    const vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
    component.setAllViewConditionInfo = [vci];

    expect(component.filters.length).toBe(1);
    const filter = component.filters[0];
    expect(filter.id).toBeDefined();
  });
  
/* DVR must review
  it('loadDetails for unit', () => {
    component.units = [{id: '1', unit: 'sqft'} as UnitDto];
    let vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
    //vci.setOfValuesSourceType = SetOfValuesSourceTypes.Unit;
    component.setAllViewConditionInfo = [vci];

    expect(component.filters.length).toBe(1);
  });

  it('loadDetails for wbs', () => {
    component.wbsTypes = [];
    let vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
    //vci.setOfValuesSourceType = SetOfValuesSourceTypes.Wbs;
    component.setAllViewConditionInfo = [vci];

    expect(component.filters.length).toBe(1);
  });

  it('updateRow for unit', () => {
    component.units = [{id: '1', unit: 'sqft'} as UnitDto];

    component.addNewRow();
    let filter = component.filters[0];
    filter.condition.fieldName = "unit";
    //filter.condition.setOfValuesSourceType = SetOfValuesSourceTypes.Unit;

    expect(filter.condition.setOfValues.length).toBe(0);

    filter.id = Guid.create().toString();
    component.updateRow(filter);

    expect(filter.condition.setOfValues.length).toBeGreaterThan(0);
  });

  it('updateRow for wbs', () => {
    const wbsType = new WbsTypeDto();
    wbsType.id = '1';
    wbsType.code = 'UniFormat_3';
    component.wbsTypes = [wbsType];

    const wbs = new WbsDto();
    wbs.id = '1';
    wbs.workBreakDownTypeId = wbsType.id;
    wbs.code = 'Code';
    component.wbses = [wbs];

    component.addNewRow();
    let filter = component.filters[0];
    filter.condition.fieldName = "wbsItemsByCode.UniFormat_3#UniFormat.code";
    //filter.condition.setOfValuesSourceType = SetOfValuesSourceTypes.Wbs;

    expect(filter.condition.setOfValues.length).toBe(0);

    filter.id = Guid.create().toString();
    component.updateRow(filter);

    expect(filter.condition.setOfValues.length).toBeGreaterThan(0);
  });
*/

  it('loadDetails', () => {
    component.loadDetails(undefined);

    let getValues = () => {
      return [{key:'Name',value:'name'}];
    }
    const vci = new ViewConditionInfo('1','name','Name',DataType.String);
    vci.setOfValues = ['name1','name2'];
    component.filterValuesProvider  = new ValuesProvider();
    component.filterValuesProvider.getValues = getValues;
    component.loadDetails([vci]);

    getValues = () => {
      return [{key:undefined, value:undefined}];
    };
    component.filterValuesProvider.getValues = getValues;
    component.loadDetails([vci]);
    expect(component.filters.length).toBe(1);
    expect(component.visibleFilters.length).toBe(1);

    // Coverage
    const notifier = TestBed.inject(EstimateItemNotifier);
    notifier.itemsUpdated.emit();

    vci.setOfValues.clear();
    component.loadDetails([vci]);
  });
  /* TODO: Uncomment when needed
  xit('unloadSetOfValues',()=>{
    const filter = new FilterModel();
    filter.filterSource = new FilterSource('name','Name');
    filter.filterSource.filterByValueChecked = undefined;
    filter.condition = new ViewConditionInfo('1','name','Name',DataType.String);
    component.unloadSetOfValues(filter);
    component.loadSetOfValues(filter);

    filter.filterSource.filterByValueChecked = {Name: new ValueChecked(true)};
    filter.condition.setOfValues = ['name1','name2'];
    component.unloadSetOfValues(filter);
    expect(filter.filterSource.filterByValueChecked['Name'].checked).toBeFalsy();

    // filter.filterSource.filterByValueChecked = {['Name']: undefined};
    // component.unloadSetOfValues(filter);
    // expect(filter.filterSource.filterByValueChecked['Name'].checked).toBeUndefined();
  })*/

  it('createFilterSource',()=>{
    const filter = new FilterModel();
    filter.filterSource = new FilterSource('name','Name');
    filter.condition = new ViewConditionInfo('1','name','Name',DataType.String);

    filter.filterSource.filterByValueChecked = undefined;
    expect(component.createFilterSource(filter)).toEqual([]);

    filter.filterSource.filterByValueChecked = {'Name1': new ValueChecked(true), 'Name2': new ValueChecked(true)};
    expect(component.createFilterSource(filter).length).toEqual(2);

    filter.filterSource = new FilterSource('cost','Cost');
    filter.condition = new ViewConditionInfo('1','cost','Cost',DataType.Number);

    filter.filterSource.filterByValueChecked = {'1': new ValueChecked(true), '2': new ValueChecked(true)};
    expect(component.createFilterSource(filter).length).toEqual(2);
  });
});
