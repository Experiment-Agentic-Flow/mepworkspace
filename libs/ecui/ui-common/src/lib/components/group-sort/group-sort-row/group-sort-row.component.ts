import { Component, Input, ViewChild, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { Guid } from 'guid-typescript';
import { EditingViewSortInfo } from '../editing-view-sort-info';
import { SortData } from '../sort-data';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { DisplayCategory } from '@hcworkspace/ecui/utils-common';
import { FieldListDropdownComponent } from '../../../components/field-list-dropdown/field-list-dropdown.component';
import { FieldInfoSelectionMode } from '../../../components/field-list/field-chooser-field-info';
import { FieldInfoHeaderMode } from '../../../components/field-list/field-info-header';
import { FieldChooserFieldInfo } from '../../../components/field-list/field-chooser-field-info';
import { KeyboardEventKey } from '../../../components/common/keyboard';
import { GroupMode } from '../../../view/group-mode';
import { ViewSortInfo } from '../../../view/view-sort-info';
import { NgClass } from '@angular/common';
import { FieldListDropdownComponent as FieldListDropdownComponent_1 } from '../../field-list-dropdown/field-list-dropdown.component';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'twineworkspace-group-sort-row',
  templateUrl: './group-sort-row.component.html',
  styleUrls: ['./group-sort-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, FieldListDropdownComponent_1, ClickOnEnterOrSpaceDirective, NgClass, FormsModule],
})
export class GroupSortRowComponent {
  @ViewChild('fieldListDropdownPanel')
  set setFieldListDropdownPanel(value: FieldListDropdownComponent) {
    if (this.editingViewSortInfo) {
      this.editingViewSortInfo.fieldComboBox = value;
    }
  }

  // Panel must set it
  @Input() createGroupOrSortHeadingTotals: (
    selectedField: FieldInfo | ViewSortInfo,
    transloco: TranslocoService,
    isGrouping?: boolean
  ) => any;

  @Input('editingViewSortInfo') set setEditingViewSortInfo(value: EditingViewSortInfo) {
    if (value) {
      this.editingViewSortInfo = value;
    }
  }

  @Input('allEditingViewSortInfo') set setAllEditingViewSortInfo(value: EditingViewSortInfo[]) {
    if (value) {
      this.allEditingViewSortInfo = value;
      //get the already selected Items to disable
      this.disabledMembers = value.filter((x) => !x.isNewSortRow).map((entry) => entry.viewSortInfo.fieldName);
    }
  }

  @Input('divSortGroupRow') set setDivSortGroupRow(value: HTMLElement) {
    if (value) {
      this.editingViewSortInfo.divSortGroupRow = value;
    }
  }

  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];
  @Input() showTrashIcon = false;

  @Output() onEditingViewSortInfoUpdate = new EventEmitter<EditingViewSortInfo>();
  @Output() sortRemoved = new EventEmitter<EditingViewSortInfo>();

  public allSortData: SortData[] = [];
  fieldSelectionMode: FieldInfoSelectionMode = FieldInfoSelectionMode.Single;
  fieldHeaderMode: FieldInfoHeaderMode = FieldInfoHeaderMode.GroupHeader;
  selectedIds: SortData[];
  editingViewSortInfo: EditingViewSortInfo;
  allEditingViewSortInfo: EditingViewSortInfo[];
  disabledMembers: string[];
  showingSeparatorControls = true;

  constructor(public transloco: TranslocoService) {}

  onFieldSelection(selectedField: FieldChooserFieldInfo) {
    if (!this.isDisabled) {
      if (this.editingViewSortInfo.isNewSortRow) {
        this.editingViewSortInfo.isCreateSave = true;
        this.editingViewSortInfo.isRowSelected = true;
        this.editingViewSortInfo.id = Guid.create().toString();
        let selectedFieldData: FieldInfo;
        selectedFieldData = this.fieldInfoDisplayCategories
          .find((x) => x.categoryName === selectedField.headerName)
          .members.find((x) => x.fieldDisplayName === selectedField.displayName);
        this.generateGroupSortInfoFromFieldInfo(selectedFieldData);
        setTimeout(() => {
          const elem = document.getElementById('expandCollapseIcon-' + this.editingViewSortInfo.name);
          if (elem) {
            elem.focus();
          }
        });
      }
    }
  }

  onChangeSeparatorCount() {
    this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);
  }

  get allsortData(): SortData[] {
    if (this.allSortData) {
      return this.allSortData;
    } else {
      return [];
    }
  }

  get isDisabled(): boolean {
    if (this.editingViewSortInfo.isNewSortRow) {
      return this.editingViewSortInfo.isCreateSave;
    }
  }
  get isEditable(): boolean {
    return this.editingViewSortInfo.isNewSortRow;
  }

  expandOrCollapseRowInfo() {
    if (!this.isDisabled) {
      this.editingViewSortInfo.isExpanded = !this.editingViewSortInfo.isExpanded;

      setTimeout(() => {
        const divSortGroupRow = this.editingViewSortInfo.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  onExpandorCollapseRowInfoKeypress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  toggleGroupingInfo() {
    this.editingViewSortInfo.grouping = !this.editingViewSortInfo.grouping;
    this.editingViewSortInfo.viewSortInfo.grouping = this.editingViewSortInfo.grouping
      ? GroupMode.HeadTotals
      : GroupMode.None;
    //the default sort of twine views doesn't contain any info about group by header description. So added below If condition
    if (
      this.editingViewSortInfo.viewSortInfo.groupHeadDescripOrName == null ||
      this.editingViewSortInfo.viewSortInfo.groupHeadDescripOrName === undefined
    ) {
      this.assignGroupHeaderDescDetails(this.editingViewSortInfo.viewSortInfo);
    }
    this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);
    setTimeout(() => {
      const elem = document.getElementById('toggleGroupingSwitch-' + this.editingViewSortInfo.name);
      if (elem) {
        elem.focus();
      }
    });
  }

  onToggleGroupKeyup(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.toggleGroupingInfo();
    }
  }

  protected constrainInputToAllowedRange(): void {
    if (this.editingViewSortInfo.separatorCount > 9) {
      this.editingViewSortInfo.separatorCount = 9;
    } else if (this.editingViewSortInfo.separatorCount < 0) {
      this.editingViewSortInfo.separatorCount = 0;
    }
  }

  toggleSortDirection(element: HTMLElement) {
    if (
      (element.id === 'sortAscending-' + this.editingViewSortInfo.name && this.editingViewSortInfo.descending) ||
      (element.id === 'sortDescending-' + this.editingViewSortInfo.name && !this.editingViewSortInfo.descending)
    ) {
      this.editingViewSortInfo.descending = !this.editingViewSortInfo.descending;
      this.editingViewSortInfo.viewSortInfo.descending = this.editingViewSortInfo.descending;
      this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);

      const id = this.editingViewSortInfo.descending
        ? 'sortDescending-' + this.editingViewSortInfo.name
        : 'sortAscending-' + this.editingViewSortInfo.name;

      setTimeout(() => {
        const elem = document.getElementById(id);
        if (elem) {
          // Required for closing side panel when clicking outside of it
          elem.focus();
        }
      });
    }
  }

  //the Sort and Grouping information in the form of ViewSortInfo is constructed in the below function, which will be passed to grid.
  private generateGroupSortInfoFromFieldInfo(selectedFieldData: FieldInfo) {
    this.assignGroupHeaderDescDetails(selectedFieldData);
    this.editingViewSortInfo.viewSortInfo.descending = this.editingViewSortInfo.descending;
    this.onEditingViewSortInfoUpdate.emit(this.editingViewSortInfo);
  }

  assignGroupHeaderDescDetails(selectedFieldData: FieldInfo | ViewSortInfo) {
    if (this.createGroupOrSortHeadingTotals) {
      this.editingViewSortInfo.viewSortInfo = this.createGroupOrSortHeadingTotals(
        selectedFieldData,
        this.transloco,
        this.editingViewSortInfo.grouping
      );
    }
    /*this.editingViewSortInfo.viewSortInfo = ViewSortOrGroup.createGroupOrSortHeadingTotals(
        selectedFieldData,
        this.transloco,
        this.editingViewSortInfo.grouping
    );*/
  }
}
