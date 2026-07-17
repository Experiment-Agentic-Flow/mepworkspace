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
import { GroupMode } from '../../../view/group-mode';
describe('GroupSortRowComponent', () => {
  let component: GroupSortRowComponent;
  let fixture: ComponentFixture<GroupSortRowComponent>;

  beforeEach(async () => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: '' } } });
      },
      saveUserSettings: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [
        GroupSortRowComponent,
        RouterTestingModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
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
    it.skip('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('general', () => {
    it.skip('should not allow undefined values', () => {
      // COVERAGE_ONLY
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
    it('should return empty array when allSortData is null', () => {
      component.allSortData = null;
      expect(component.allsortData.length).toBe(0);
    });

    it('should return allSortData array when allSortData is assigned', () => {
      component.allSortData = [new SortData('new', 'icon'), new SortData('second', 'icon2')];
      expect(component.allsortData.length).toBe(2);
      expect(component.allsortData[0].categoryName).toBe('new');
    });

    it('should update allEditingViewSortInfo and disabledMembers when setAllEditingViewSortInfo is assigned', () => {
      const data = [component.editingViewSortInfo];
      component.setAllEditingViewSortInfo = data;
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(component.allEditingViewSortInfo[0]).toBe(component.editingViewSortInfo);
    });
  });

  describe('onFieldSelection', () => {
    it('should set isCreateSave, isRowSelected and emit update when selecting field for new row', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      const member = [
        { fieldDisplayName: 'field', fieldName: 'field' },
        { fieldDisplayName: 'name', fieldName: 'name' },
      ];
      component.fieldInfoDisplayCategories = [
        { categoryName: 'field', iconName: 'icon', members: member },
        { categoryName: 'head', iconName: 'icon', members: member },
      ];

      component.editingViewSortInfo = new EditingViewSortInfo();
      component.editingViewSortInfo.name = 'name';
      component.editingViewSortInfo.descending = true;
      component.editingViewSortInfo.grouping = false;
      const field = new FieldChooserFieldInfo('2', 'name');
      field.headerName = 'head';
      component.onFieldSelection(field);

      expect(component.editingViewSortInfo.isCreateSave).toBeTruthy();
      expect(component.editingViewSortInfo.isRowSelected).toBeTruthy();
      expect(component.editingViewSortInfo.isNewSortRow).toBeFalsy();
      expect(emitSpy).toHaveBeenCalledWith(component.editingViewSortInfo);
    });

    it('should not process field selection when isCreateSave is true and set isDisabled to true', () => {
      component.editingViewSortInfo.isCreateSave = true;
      component.onFieldSelection(undefined);
      expect(component.isDisabled).toBeTruthy();
    });
  });

  describe('toggleSortDirection', () => {
    it('should toggle descending to true when currently ascending and emit update', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.name = 'name';
      component.editingViewSortInfo.descending = false;
      component.editingViewSortInfo.grouping = false;
      component.editingViewSortInfo.viewSortInfo = new ViewSortInfo('1', 'field', 'field', DataType.Number);
      component.toggleSortDirection({ id: 'sortDescending-name' } as HTMLElement);
      expect(component.editingViewSortInfo.descending).toBeTruthy();
      expect(component.editingViewSortInfo.viewSortInfo.descending).toBeTruthy();
      expect(emitSpy).toHaveBeenCalledWith(component.editingViewSortInfo);
    });

    it('should toggle descending to false when currently descending and emit update', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.name = 'name';
      component.editingViewSortInfo.descending = true;
      component.editingViewSortInfo.grouping = false;
      component.editingViewSortInfo.viewSortInfo = new ViewSortInfo('1', 'field', 'field', DataType.Number);
      component.toggleSortDirection({ id: 'sortAscending-name' } as HTMLElement);
      expect(component.editingViewSortInfo.descending).toBeFalsy();
      expect(component.editingViewSortInfo.viewSortInfo.descending).toBeFalsy();
      expect(emitSpy).toHaveBeenCalledWith(component.editingViewSortInfo);
    });

    it('should not toggle direction when descending is undefined', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.descending = undefined;
      component.toggleSortDirection({ id: 'sortDescending-name' } as HTMLElement);
      expect(component.editingViewSortInfo.descending).toBeUndefined();
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('expandOrCollapseRowInfo', () => {
    it('should toggle isExpanded to true when currently false', () => {
      component.editingViewSortInfo.isExpanded = false;
      component.expandOrCollapseRowInfo();
      expect(component.editingViewSortInfo.isExpanded).toBeTruthy();
    });

    it('should toggle isExpanded to false when currently true', () => {
      component.editingViewSortInfo.isExpanded = true;
      component.editingViewSortInfo.divSortGroupRow = undefined;
      component.expandOrCollapseRowInfo();
      expect(component.editingViewSortInfo.isExpanded).toBeFalsy();
    });

    it('should not toggle isExpanded and return isDisabled true when isCreateSave is true', () => {
      component.editingViewSortInfo.isCreateSave = true;
      const initialExpanded = component.editingViewSortInfo.isExpanded;
      component.expandOrCollapseRowInfo();
      expect(component.editingViewSortInfo.isExpanded).toBe(initialExpanded);
      expect(component.isDisabled).toBe(true);
    });
  });

  describe('onExpandorCollapseRowInfoKeypress', () => {
    it('should call stopPropagation and preventDefault when Space key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
      } as unknown as KeyboardEvent;
      component.onExpandorCollapseRowInfoKeypress(event);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not call stopPropagation or preventDefault when non-Space key is pressed', () => {
      const event = {
        key: KeyboardEventKey.ArrowUp,
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
      } as unknown as KeyboardEvent;
      component.onExpandorCollapseRowInfoKeypress(event);
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('toggleGroupingInfo', () => {
    it('should toggle grouping to true and set viewSortInfo grouping to HeadTotals when currently false and emit update', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.grouping = false;
      component.toggleGroupingInfo();
      fixture.detectChanges();
      expect(component.editingViewSortInfo.grouping).toBeTruthy();
      expect(component.editingViewSortInfo.viewSortInfo.grouping).toBe(GroupMode.HeadTotals);
      expect(emitSpy).toHaveBeenCalledWith(component.editingViewSortInfo);
    });

    it('should toggle grouping to false and set viewSortInfo grouping to None when currently true and emit update', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.grouping = true;
      component.toggleGroupingInfo();
      fixture.detectChanges();
      expect(component.editingViewSortInfo.grouping).toBeFalsy();
      expect(component.editingViewSortInfo.viewSortInfo.grouping).toBe(GroupMode.None);
      expect(emitSpy).toHaveBeenCalledWith(component.editingViewSortInfo);
    });
  });

  describe('onChangeSeparatorCount', () => {
    it('should emit onEditingViewSortInfoUpdate with editingViewSortInfo when separator count changes', () => {
      const spy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.viewSortInfo = new ViewSortInfo('1', 'field', 'field', DataType.Number);
      component.editingViewSortInfo.separatorCount = 3;
      component.onChangeSeparatorCount();
      expect(spy).toHaveBeenCalledWith(component.editingViewSortInfo);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onToggleGroupKeyup', () => {
    it('should toggle grouping when Enter or Space key is pressed and not toggle for other keys', () => {
      const emitSpy = jest.spyOn(component.onEditingViewSortInfoUpdate, 'emit');
      component.editingViewSortInfo.grouping = false;

      component.onToggleGroupKeyup({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
      expect(component.editingViewSortInfo.grouping).toBeFalsy();
      expect(emitSpy).not.toHaveBeenCalled();

      component.onToggleGroupKeyup({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(component.editingViewSortInfo.grouping).toBeTruthy();
      expect(emitSpy).toHaveBeenCalledTimes(1);

      component.onToggleGroupKeyup({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.editingViewSortInfo.grouping).toBeFalsy();
      expect(emitSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('assignGroupHeaderDescDetails', () => {
    it('should set viewSortInfo with correct fieldName when createGroupOrSortHeadingTotals is defined', () => {
      component.editingViewSortInfo.viewSortInfo = undefined;
      const viewSortInfo = new ViewSortInfo('1', 'wbsItemsByCode.field', 'field', DataType.Number);
      component.assignGroupHeaderDescDetails(viewSortInfo);
      expect(component.editingViewSortInfo.viewSortInfo).toBeDefined();
      expect(component.editingViewSortInfo.viewSortInfo.fieldName).toBe('wbsItemsByCode.field');
    });

    it('should set viewSortInfo with grouping applied when editingViewSortInfo.grouping is true', () => {
      component.editingViewSortInfo.viewSortInfo = undefined;
      component.editingViewSortInfo.grouping = true;
      const viewSortInfo = new ViewSortInfo('1', 'wbsItemsByCode.field', 'field', DataType.Number);
      component.assignGroupHeaderDescDetails(viewSortInfo);
      expect(component.editingViewSortInfo.viewSortInfo).toBeDefined();
      expect(component.editingViewSortInfo.viewSortInfo.fieldName).toBe('wbsItemsByCode.field');
    });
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
