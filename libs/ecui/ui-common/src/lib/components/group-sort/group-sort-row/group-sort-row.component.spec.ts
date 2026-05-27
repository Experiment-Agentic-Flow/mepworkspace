import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { GroupSortRowComponent } from './group-sort-row.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';
import { EditingViewSortInfo } from '../editing-view-sort-info';
import { SortData } from '../sort-data';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { UiCommonModule } from '../../../ui-common.module';
import { FieldChooserFieldInfo } from '../../../components/field-list/field-chooser-field-info';
import { KeyboardEventKey } from '../../../components/common/keyboard';
import { ViewSortOrGroup } from '../../../view/view-sortorgroup';
import { StateService } from '../../../application-services/state.service';
import { ViewSortInfo } from '../../../view/view-sort-info';
describe('GroupSortRowComponent', () => {
  let component: GroupSortRowComponent;
  let fixture: ComponentFixture<GroupSortRowComponent>;

  beforeEach(async() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: "" }}});
      },
      saveUserSettings: () => {}
    };

    await TestBed.configureTestingModule({
      imports: [GroupSortRowComponent, RouterTestingModule, UiCommonModule, StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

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

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('general', () => {
    it('should not allow undefined values', () => { // COVERAGE_ONLY
      component.setDivSortGroupRow = undefined;
      component.setAllEditingViewSortInfo = undefined;
      component.setEditingViewSortInfo = undefined;
      component.setFieldListDropdownPanel = undefined;

      expect(component.setDivSortGroupRow).toBeUndefined();
      expect(component.setAllEditingViewSortInfo).toBeUndefined();
      expect(component.setEditingViewSortInfo).toBeUndefined();
      expect(component.setFieldListDropdownPanel).toBeUndefined();
    });
  });

  describe('allsortData', () => {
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
  });

  describe('onFieldSelection', () => {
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
  });

  describe('toggleSortDirection', () => {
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
  });

  describe('expandOrCollapseRowInfo', () => {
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
  });

  describe('onExpandorCollapseRowInfoKeypress', () => {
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
  });

  describe('toggleGroupingInfo', () => {
    it('on toggling GroupingInfo', () => {
      component.toggleGroupingInfo();
      fixture.detectChanges();
      expect(component.editingViewSortInfo.grouping).toBeTruthy();
    });
  });

  describe('onChangeSeparatorCount', () => {
    it('should onChangeSeparatorCount', () => {
      const spy = jest.spyOn(component.onEditingViewSortInfoUpdate,'emit');
      component.onChangeSeparatorCount();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onToggleGroupKeyup', () => {
    it('should Toggle Group on Keyup', () => {
      component.onToggleGroupKeyup({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
      expect(component.editingViewSortInfo.grouping).toBeFalsy();

      component.onToggleGroupKeyup({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.editingViewSortInfo.grouping).toBeTruthy();

      component.onToggleGroupKeyup({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.editingViewSortInfo.grouping).toBeFalsy();
    });
  });

  describe('assignGroupHeaderDescDetails', () => {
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
  });

  describe('constrainInputToAllowedRange', () => {
    it('should constrain input to allowed range', () => {
      const inputEl = fixture.nativeElement.querySelector('#separator-count') as HTMLInputElement;
      expect(inputEl).toBeTruthy();

      inputEl.valueAsNumber = -1;
      inputEl.dispatchEvent(new Event('input'));
      expect(component.editingViewSortInfo.separatorCount).toBe(0);

      inputEl.valueAsNumber = 10;
      inputEl.dispatchEvent(new Event('input'));
      expect(component.editingViewSortInfo.separatorCount).toBe(9);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
