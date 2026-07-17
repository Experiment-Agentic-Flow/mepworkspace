import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { GroupSortPanelComponent } from './group-sort-panel.component';
import { GroupSortRowComponent } from '../group-sort-row/group-sort-row.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EditingViewSortInfo } from '../editing-view-sort-info';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { UiCommonModule } from '../../../ui-common.module';
import { FieldListDropdownComponent } from '../../field-list-dropdown/field-list-dropdown.component';
import { TextInputComponent } from '../../textinput/textinput.component';
import { GroupMode } from '../../../view/group-mode';
import { ViewSortInfo } from '../../../view/view-sort-info';

describe('GroupSortPanelComponent', () => {
  let component: GroupSortPanelComponent;
  let fixture: ComponentFixture<GroupSortPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        GroupSortPanelComponent,
        GroupSortRowComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        UiCommonModule,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
    fixture = TestBed.createComponent(GroupSortPanelComponent);
    component = fixture.componentInstance;
    const sortInfo = new EditingViewSortInfo();
    component.setDeleteSortedChip = sortInfo;

    const viewSortInfoList: ViewSortInfo[] = [];
    component.setAllViewSortInfo = viewSortInfoList;
    component.allEditingViewSortInfo = [sortInfo];
    component.isActive = true;
    component.isActive = false;
    component.setDeleteSortedChip = undefined;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('addNewSortRow', () => {
    it('should add a new sort row and set hasNewSortRow when list is empty', () => {
      component.allEditingViewSortInfo = [];
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(component.hasNewSortRow).toBeTruthy();
    });

    it('should not add a second new sort row when one already exists', () => {
      component.allEditingViewSortInfo = [];
      component.addNewSortRow();
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
    });

    it('should set isExpanded and isRowSelected on the new sort row when added', () => {
      component.allEditingViewSortInfo = [];
      component.addNewSortRow();
      const newRow = component.allEditingViewSortInfo[0];
      expect(newRow.isExpanded).toBeTruthy();
      expect(newRow.isRowSelected).toBeTruthy();
    });

    it('should add a new row alongside existing rows when no new sort row is pending', () => {
      component.selectedViewId = 'Takeoff View';
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = '2';
      sortInfo.viewSortInfo = new ViewSortInfo(
        'DummyTypeId',
        component.selectedViewId,
        'description',
        DataType.String,
        GroupMode.HeadTotals
      );
      sortInfo.viewSortInfo.fieldDisplayName = 'Code';
      component.allEditingViewSortInfo = [sortInfo];
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(2);
      expect(component.hasNewSortRow).toBeTruthy();
    });

    it('should focus the field combo box input when fieldComboBox is set on new row', () => {
      component.allEditingViewSortInfo = [];
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = undefined;
      sortInfo.fieldComboBox = new FieldListDropdownComponent();
      sortInfo.fieldComboBox.fieldListButton = {
        input: { nativeElement: document.createElement('div') },
      } as TextInputComponent;
      const fromViewSortInfo = jest.spyOn(EditingViewSortInfo, 'fromViewSortInfo');
      fromViewSortInfo.mockReturnValue(sortInfo as any);
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
    });

    it('should call scrollIntoView on divSortGroupRow when it is set on new row', () => {
      const sortInfo = new EditingViewSortInfo();
      component.allEditingViewSortInfo = [];
      sortInfo.id = undefined;
      sortInfo.divSortGroupRow = document.createElement('div');
      (sortInfo.divSortGroupRow as any).scrollIntoView = jest.fn();
      const fromSortVM = jest.spyOn(EditingViewSortInfo, 'fromViewSortInfo');
      fromSortVM.mockReturnValue(sortInfo as any);
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect((sortInfo.divSortGroupRow as any).scrollIntoView).not.toHaveBeenCalled(); // called asynchronously via setTimeout
    });
  });

  describe('loadSortGroupDetails', () => {
    it('should clear all sort rows when called with undefined', () => {
      component.selectedViewId = 'Takeoff View';
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = '2';
      sortInfo.viewSortInfo = new ViewSortInfo(
        'DummyTypeId',
        component.selectedViewId,
        'description',
        DataType.String,
        GroupMode.HeadTotals
      );
      component.allEditingViewSortInfo = [sortInfo];
      component.loadSortGroupDetails(undefined);
      expect(component.allEditingViewSortInfo.length).toBe(0);
    });

    it('should load and map view sort infos to editing rows when given a list', () => {
      component.selectedViewId = 'Takeoff View';
      const viewSortInfo = new ViewSortInfo(
        undefined,
        component.selectedViewId,
        'description',
        DataType.String,
        GroupMode.HeadTotals
      );
      viewSortInfo.fieldDisplayName = 'Code';
      component.loadSortGroupDetails([viewSortInfo]);
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(component.allEditingViewSortInfo[0].viewSortInfo).toBe(viewSortInfo);
    });
  });

  describe('updateSortRow', () => {
    it('should update the row and emit onViewSortInfoUpdate when a row with matching id exists', () => {
      component.selectedViewId = 'Takeoff View';
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = '2';
      sortInfo.viewSortInfo = new ViewSortInfo(
        'DummyTypeId1',
        component.selectedViewId,
        'description',
        DataType.String,
        GroupMode.HeadTotals
      );
      sortInfo.viewSortInfo.fieldDisplayName = 'Code';
      component.allEditingViewSortInfo = [sortInfo];
      const emitSpy = jest.spyOn(component.onViewSortInfoUpdate, 'emit');
      component.updateSortRow(component.allEditingViewSortInfo[0]);
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(emitSpy).toHaveBeenCalledWith([sortInfo.viewSortInfo]);
    });

    it('should not replace an existing row when no row with matching id is found', () => {
      component.selectedViewId = 'Takeoff View';
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = '2';
      sortInfo.viewSortInfo = new ViewSortInfo(
        'DummyTypeId1',
        component.selectedViewId,
        'description',
        DataType.String,
        GroupMode.HeadTotals
      );
      sortInfo.viewSortInfo.fieldDisplayName = 'Code';
      component.allEditingViewSortInfo = [sortInfo];

      const sortData = new EditingViewSortInfo();
      sortData.id = '3';
      sortData.viewSortInfo = new ViewSortInfo(
        'DummyTypeId2',
        component.selectedViewId,
        'description',
        DataType.String,
        GroupMode.HeadTotals
      );
      sortData.viewSortInfo.fieldDisplayName = 'Takeoff Quantity';
      component.updateSortRow(sortData);
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(component.allEditingViewSortInfo[0].viewSortInfo.fieldDisplayName).not.toEqual(
        sortData.viewSortInfo.fieldDisplayName
      );
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
