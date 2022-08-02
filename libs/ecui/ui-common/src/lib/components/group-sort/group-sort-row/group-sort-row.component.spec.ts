import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { GroupSortRowComponent } from './group-sort-row.component';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { of } from 'rxjs';
import { EditingViewSortInfo, SortData } from '../group-sort-model';
import { DataType } from "@hcworkspace/ecui/utils-common";
import { UiCommonModule } from 'libs/ecui/ui-common/src/lib/ui-common.module';
import { FieldChooserFieldInfo } from 'libs/ecui/ui-common/src/lib/components/field-list/field-list.model';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { ViewSettingsDto, ViewSortInfo } from '@hcworkspace/ecui/ui-common';
import { ViewSortOrGroup } from '../../spreadsheet/view/view-sortorgroup';

describe('GroupSortRowComponent', () => {
  let component: GroupSortRowComponent;
  let fixture: ComponentFixture<GroupSortRowComponent>;

  beforeEach(waitForAsync(() => {
    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({ value: { settings: { Views: new ViewSettingsDto() } } });
      },
      saveUserAppSettings: () => {}
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, UiCommonModule, StoreModule.forRoot({}), TranslocoTestingModule, MatIconModule],
      declarations: [GroupSortRowComponent],
      providers: [
        { provide: Store },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupSortRowComponent);
    component = fixture.componentInstance;
    component.createGroupOrSortHeadingTotals = ViewSortOrGroup.createGroupOrSortHeadingTotals;

    const editingViewSortInfo = new EditingViewSortInfo();
    editingViewSortInfo.id = '1';
    editingViewSortInfo.name = 'new';
    const viewSortInfo = new ViewSortInfo('1', 'field', 'field', DataType.Number);
    component.editingViewSortInfo = new EditingViewSortInfo();
    component.setEditingViewSortInfo = EditingViewSortInfo.fromViewSortInfo(viewSortInfo);
    component.setDivSortGroupRow = document.createElement('div');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not allow undefined values', () => {
    component.setDivSortGroupRow = undefined;
    component.setAllEditingViewSortInfo = undefined;
    component.setEditingViewSortInfo = undefined;
    component.setFieldListDropdownPanel = undefined;

    expect(component.setDivSortGroupRow).toBeUndefined();
    expect(component.setAllEditingViewSortInfo).toBeUndefined();
    expect(component.setEditingViewSortInfo).toBeUndefined();
    expect(component.setFieldListDropdownPanel).toBeUndefined();
  });

  it('get all sort data', () => {
    component.setDivSortGroupRow = {} as HTMLElement;
    let allData = [];
    component.allSortData = null;
    allData = component.allsortData;
    expect(allData.length).toBe(0);

    allData.push(new SortData('new', 'icon'));
    component.allSortData = allData;
    expect(allData.length).toBe(1);

    const data = [];
    data.push(component.editingViewSortInfo);
    component.setAllEditingViewSortInfo = data;
    expect(component.allEditingViewSortInfo.length).toBe(1);
  });

  it('On field selection', () => {
    const member = [{ fieldDisplayName: 'field', fieldName: 'field' }, { fieldDisplayName: 'name', fieldName: 'name' }];
    component.fieldInfoDisplayCategories = [
      { categoryName: 'field', iconName: 'icon', members: member },
      { categoryName: 'head', iconName: 'icon', members: member }
    ];
    const field = new FieldChooserFieldInfo('1', 'field');
    field.headerName = 'field';
    component.onFieldSelection(field);

    component.editingViewSortInfo = new EditingViewSortInfo();
    field.key = '2';
    field.displayName = 'name';
    field.headerName = 'head';
    component.editingViewSortInfo.name = 'name';
    component.editingViewSortInfo.descending = true;
    component.editingViewSortInfo.grouping = false;
    component.onFieldSelection(field);

    component.editingViewSortInfo.id = '1';
    component.onFieldSelection(field);
    expect(component.editingViewSortInfo.isNewSortRow).toBeFalsy();
  });

  it('else part with onFieldSelection', () => {
    component.editingViewSortInfo.isCreateSave = true;
    component.onFieldSelection(undefined);
    expect(component.isDisabled).toBeTruthy();
  });

  it('On Sort direction toggle to descending', () => {
    component.editingViewSortInfo.name = 'name';
    component.editingViewSortInfo.descending = false;
    component.editingViewSortInfo.grouping = false;
    component.editingViewSortInfo.viewSortInfo = new ViewSortInfo('1', 'field', 'field', DataType.Number);
    component.toggleSortDirection({ id: 'sortDescending-name' } as HTMLElement);
    expect(component.editingViewSortInfo.descending).toBeTruthy();
  });

  it('On Sort direction toggle to ascending', () => {
    component.editingViewSortInfo.name = 'name';
    component.editingViewSortInfo.descending = true;
    component.editingViewSortInfo.grouping = false;
    component.editingViewSortInfo.viewSortInfo = new ViewSortInfo('1', 'field', 'field', DataType.Number);
    component.toggleSortDirection({ id: 'sortAscending-name' } as HTMLElement);
    expect(component.editingViewSortInfo.descending).toBeFalsy();
  });

  it('esle part with sort direction toggle', () => {
    component.editingViewSortInfo.descending = undefined;
    component.toggleSortDirection({ id: 'sortDescending-name' } as HTMLElement);
    expect(component.editingViewSortInfo.descending).toBeUndefined();
  });

  it('On Expanding row', () => {
    component.editingViewSortInfo.isExpanded = false;
    component.expandOrCollapseRowInfo();
    expect(component.editingViewSortInfo.isExpanded).toBeTruthy();
  });

  it('should scroll to view', () => {
    component.editingViewSortInfo.divSortGroupRow = undefined;
    component.expandOrCollapseRowInfo();
    expect(component.editingViewSortInfo.isExpanded).toBeFalsy();
  });

  it('should Expand RowInfo on Keypress', () => {
    component.onExpandorCollapseRowInfoKeypress({
      key: KeyboardEventKey.ArrowUp,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);
    expect(component.editingViewSortInfo.isExpanded).toBeTruthy();

    component.onExpandorCollapseRowInfoKeypress({
      key: KeyboardEventKey.Space,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);
    expect(component.editingViewSortInfo.isExpanded).toBeTruthy();

    component.editingViewSortInfo.isCreateSave = true;
    component.expandOrCollapseRowInfo();
    expect(component.isDisabled).toBe(true);
  });

  it('on toggling GroupingInfo', () => {
    component.toggleGroupingInfo();
    fixture.detectChanges();
    expect(component.editingViewSortInfo.grouping).toBeTruthy();
  });

  it('should Toggle Group on Keyup', () => {
    component.onToggleGroupKeyup({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    expect(component.editingViewSortInfo.grouping).toBeFalsy();

    component.onToggleGroupKeyup({ key: KeyboardEventKey.Space } as KeyboardEvent);
    expect(component.editingViewSortInfo.grouping).toBeTruthy();

    component.onToggleGroupKeyup({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.editingViewSortInfo.grouping).toBeFalsy();
  });

  it('assign GroupHeader Description Details',()=>{
    component.editingViewSortInfo.viewSortInfo = undefined;
    const viewSortInfo = new ViewSortInfo('1', 'wbsItemsByCode.field', 'field', DataType.Number);
    component.assignGroupHeaderDescDetails(viewSortInfo);
    expect(component.editingViewSortInfo.viewSortInfo).toBeDefined();

    component.editingViewSortInfo.viewSortInfo = undefined;
    component.editingViewSortInfo.grouping = true;
    component.assignGroupHeaderDescDetails(viewSortInfo);
    expect(component.editingViewSortInfo.viewSortInfo).toBeDefined();
  })

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
