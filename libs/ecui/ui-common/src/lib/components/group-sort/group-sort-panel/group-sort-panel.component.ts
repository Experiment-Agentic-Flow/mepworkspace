import { Component, Input, Output, EventEmitter, AfterViewChecked, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoService, TranslocoDirective } from '@jsverse/transloco';
import { EditingViewSortInfo } from '../editing-view-sort-info';
import { Guid } from 'guid-typescript';
import { DisplayCategory, FocusHelper, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { GroupMode } from '../../../view/group-mode';
import { ViewSortInfo } from '../../../view/view-sort-info';
import { EmptyStateData } from '../../empty-state/empty-state-data';
import { EmptyStateComponent } from '../../empty-state/empty-state.component';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';
import { NgClass } from '@angular/common';
import { GroupSortRowComponent } from '../group-sort-row/group-sort-row.component';

@Component({
  selector: 'twineworkspace-group-sort-panel',
  templateUrl: './group-sort-panel.component.html',
  styleUrls: ['./group-sort-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslocoDirective, ClickOnEnterOrSpaceDirective, NgClass, EmptyStateComponent, GroupSortRowComponent],
})
export class GroupSortPanelComponent implements AfterViewChecked {
  // Callers (like EstimateComponent) must set it
  @Input() createGroupOrSortHeadingTotals: (
    selectedField: FieldInfo | ViewSortInfo,
    transloco: TranslocoService,
    isGrouping?: boolean
  ) => any;

  @Input('allViewSortInfo') set setAllViewSortInfo(value: ViewSortInfo[]) {
    //On View changes, the Sort/Group should be refreshed
    this.loadSortGroupDetails(value);
  }

  @Input('deleteSortedChip') set setDeleteSortedChip(value: EditingViewSortInfo) {
    if (value) {
      this.allEditingViewSortInfo.remove(value);
    }
  }

  @Input() disabled = false;
  @Input() disabledEmptyStateData = new EmptyStateData();

  @Input('isActive') set isActive(newActiveState: boolean) {
    // if activating, set focus and clear empty row
    if (newActiveState && newActiveState !== this.isActiveState) {
      this.allEditingViewSortInfo = this.allEditingViewSortInfo.filter((entry) => !entry.isNewSortRow);

      this.focusHelper.requestFocusOnId('addNewSortButton');
    }

    this.isActiveState = newActiveState;
  }

  @Input() selectedViewId: string;
  @Input() descriptionOrNameField: string;
  @Input() recTypeId: string;
  @Input() fieldInfoDisplayCategories: DisplayCategory[] = [];
  @Input() showTrashIcon: boolean;

  @Output() onViewSortInfoUpdate = new EventEmitter<ViewSortInfo[]>();
  @Output() onEditingViewSortInfo = new EventEmitter<EditingViewSortInfo>();
  @Output() sortRemoved = new EventEmitter<EditingViewSortInfo>();

  isActiveState = false;
  focusHelper = new FocusHelper();
  allEditingViewSortInfo: EditingViewSortInfo[] = [];
  isExpanded = false;
  isNewGroupSortRow = false;
  emptyStateData = new EmptyStateData();
  translationLanguageChanged: TranslationLanguageChanged;

  constructor(public translation: TranslocoService) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    this.languageChanged();
  }

  languageChanged() {
    this.emptyStateData.title = this.translation.translate('sortingPanel.noSortApplied');
    this.emptyStateData.innerText = this.translation.translate('sortingPanel.messageToAddSort');
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
  }

  get hasNewSortRow(): boolean {
    return this.allEditingViewSortInfo.some((sortItem) => sortItem.isNewSortRow);
  }

  addNewSortRow() {
    if (!this.disabled && !this.hasNewSortRow) {
      const viewSortInfo = new ViewSortInfo(
        this.recTypeId,
        this.selectedViewId,
        this.descriptionOrNameField,
        DataType.String,
        GroupMode.HeadTotals
      );

      const editingViewSortInfo = EditingViewSortInfo.fromViewSortInfo(viewSortInfo);
      this.allEditingViewSortInfo = [...this.allEditingViewSortInfo, editingViewSortInfo];

      editingViewSortInfo.isExpanded = true;
      editingViewSortInfo.isRowSelected = true;

      setTimeout(() => {
        if (
          editingViewSortInfo.fieldComboBox &&
          editingViewSortInfo.fieldComboBox &&
          editingViewSortInfo.fieldComboBox.fieldListButton
        ) {
          editingViewSortInfo.fieldComboBox.fieldListButton.input.nativeElement.focus();
        }

        const divSortGroupRow = editingViewSortInfo.divSortGroupRow;
        if (divSortGroupRow) {
          divSortGroupRow.scrollIntoView();
        }
      }, 0);
    }
  }

  updateSortRow(editingViewSortInfo: EditingViewSortInfo) {
    let index = this.allEditingViewSortInfo.findIndex(
      (x) =>
        x.viewSortInfo.fieldDisplayName === editingViewSortInfo.viewSortInfo.fieldDisplayName &&
        x.id === editingViewSortInfo.id
    );
    if (index === -1) {
      index = this.allEditingViewSortInfo.findIndex((x) => x.isNewSortRow === true);
    }
    this.allEditingViewSortInfo[index] = editingViewSortInfo;
    //Remove the empty data
    const allSortInfo = this.allEditingViewSortInfo.filter((entry) => !entry.isNewSortRow);
    const viewSortInfo: ViewSortInfo[] = allSortInfo.map((x) => x.viewSortInfo);
    this.onViewSortInfoUpdate.emit(viewSortInfo);
    this.emitChipDetails();
  }

  emitChipDetails() {
    this.allEditingViewSortInfo.forEach((sortInfo) => {
      if (!sortInfo.isNewSortRow) {
        sortInfo.name = sortInfo.viewSortInfo.fieldDisplayName;
        this.onEditingViewSortInfo.emit(sortInfo);
      }
    });
  }

  loadSortGroupDetails(list: ViewSortInfo[]) {
    this.allEditingViewSortInfo = [];
    if (list) {
      this.allEditingViewSortInfo = list.map((entry) => {
        const viewSort = EditingViewSortInfo.fromViewSortInfo(entry);
        viewSort.id = Guid.create().toString();
        return viewSort;
      });
      this.emitChipDetails();
    }
  }
}
