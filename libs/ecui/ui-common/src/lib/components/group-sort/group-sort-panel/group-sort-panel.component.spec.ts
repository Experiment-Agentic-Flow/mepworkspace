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

// Todo Later
describe('GroupSortPanelComponent', () => {
  let component: GroupSortPanelComponent;
  let fixture: ComponentFixture<GroupSortPanelComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        GroupSortPanelComponent, GroupSortRowComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        UiCommonModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupSortPanelComponent);
    component = fixture.componentInstance;
    const sortInfo = new EditingViewSortInfo();
    component.setDeleteSortedChip = sortInfo;

    const ViewSortInfo: ViewSortInfo[] = [];
    component.setAllViewSortInfo = ViewSortInfo;
    component.allEditingViewSortInfo = [sortInfo];
    component.isActive = true
    component.isActive = false
    component.setDeleteSortedChip = undefined;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('addNewSortRow', () => {
    it('should check add sort row 1', () => {
      component.allEditingViewSortInfo = [];
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(component.hasNewSortRow).toBeTruthy();
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
    });

    it('should check add sort row 2', () => {
      component.selectedViewId = "Takeoff View"
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = "2";
      sortInfo.viewSortInfo = new ViewSortInfo("DummyTypeId", component.selectedViewId, "description", DataType.String, GroupMode.HeadTotals);
      sortInfo.viewSortInfo.fieldDisplayName = "Code";
      component.allEditingViewSortInfo = [sortInfo];
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(2);

      component.loadSortGroupDetails(undefined);

      sortInfo.viewSortInfo = new ViewSortInfo(undefined, component.selectedViewId, "description", DataType.String, GroupMode.HeadTotals);

      component.loadSortGroupDetails([sortInfo.viewSortInfo]);
      expect(component.allEditingViewSortInfo.length).toBe(1);
    });


    it('should check add sort - mock editing sort row to check focus', () => {
      component.allEditingViewSortInfo = [];
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = undefined;
      sortInfo.fieldComboBox = new FieldListDropdownComponent();
      sortInfo.fieldComboBox.fieldListButton = { input: { nativeElement: document.createElement('div') } } as TextInputComponent;
      const fromViewSortInfo = jest.spyOn(EditingViewSortInfo, 'fromViewSortInfo');
      fromViewSortInfo.mockReturnValue(sortInfo as any);
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
    });

    it('should check add sort- mock editing sort row to check scrollIntoView', () => {
      const sortInfo = new EditingViewSortInfo();
      component.allEditingViewSortInfo = [];
      const newSort = sortInfo;
      newSort.id = undefined;
      newSort.divSortGroupRow = document.createElement('div');
      const fromSortVM = jest.spyOn(EditingViewSortInfo, 'fromViewSortInfo');
      fromSortVM.mockReturnValue(newSort as any);
      component.addNewSortRow();
      expect(component.allEditingViewSortInfo.length).toBe(1);
    });
  });

  describe('updateSortRow', () => {
    it('should update new sort row', () => {
      component.selectedViewId = "Takeoff View"
      const sortInfo = new EditingViewSortInfo();
      sortInfo.id = "2";
      sortInfo.viewSortInfo = new ViewSortInfo("DummyTypeId1", component.selectedViewId, "description", DataType.String, GroupMode.HeadTotals);
      sortInfo.viewSortInfo.fieldDisplayName = "Code";
      component.allEditingViewSortInfo = [sortInfo];
      component.updateSortRow(component.allEditingViewSortInfo[0]);
      expect(component.allEditingViewSortInfo.length).toBe(1);

      const sortData = new EditingViewSortInfo();
      sortData.id = "3";
      sortData.viewSortInfo = new ViewSortInfo("DummyTypeId2", component.selectedViewId, "description", DataType.String, GroupMode.HeadTotals);
      sortData.viewSortInfo.fieldDisplayName = "Takeoff Quantity";
      component.updateSortRow(sortData);
      expect(component.allEditingViewSortInfo.length).toBe(1);
      expect(component.allEditingViewSortInfo[0].viewSortInfo.fieldDisplayName).not.toEqual(sortData.viewSortInfo.fieldDisplayName);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
