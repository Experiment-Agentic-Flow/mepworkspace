import { EventEmitter } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { WaitingTextLogic } from './waiting-text-logic';
import { ChangeModel } from './change-model';
import {
  ChangeHistoryRow,
  ChangeHistoryRowEntry,
  ChangeHistoryRowSection,
  ChangeHistoryGroup,
} from '@hcworkspace/ecui/utils-common-model';
import { ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { Guid } from 'guid-typescript';

// Helper to handle change history for containers like Estimate or CostLibrary (but somewhat neutral to them)
export class ChangeHelper {
  public waitingTextLogic: WaitingTextLogic;
  public viewChanged = new EventEmitter<boolean[]>();
  public groups: ChangeHistoryGroup[] = [];

  public selectedItems: { id: string; label: string }[];
  private selectedTypeId: string;
  protected changes: ChangeModel[] = [];

  constructor(public translation: TranslocoService) {
    this.waitingTextLogic = new WaitingTextLogic(
      translation ? translation.translate('loadingProgressText') : 'Loading'
    );
    this.createGroups();
    this.updateChangesForGroups();
  }

  languageChanged() {
    if (this.translation) {
      this.waitingTextLogic.setBaseMessage(this.translation.translate('loadingProgressText'));
    }
  }

  set isLoading(value: boolean) {
    if (value) {
      this.waitingTextLogic.start();
    } else {
      this.waitingTextLogic.stop();
    }
  }

  get isLoading(): boolean {
    return this.waitingTextLogic.waiting;
  }

  selectItems(items: { id: string; label: string }[], typeId: string) {
    this.selectedItems = items;
    this.selectedTypeId = typeId;
    this.updateChangesForGroups();
  }

  refreshChanges(groupId: string) {
    const group = this.groups.find((g) => g.id === groupId);
    if (group) {
      this.updateChangesForGroup(group);
    }
  }

  protected createGroups() {}

  protected updateChangesForGroups() {
    this.groups.forEach((group) => this.updateChangesForGroup(group));
  }

  private updateChangesForGroup(group: ChangeHistoryGroup) {
    let changes: ChangeModel[] = [];
    let multiSelection = false;

    if (!group.canFilterByItem) {
      changes = this.changes.filter((cm) => cm.objectTypeId === group.objectTypeId);
    } else if (this.selectedItems && this.selectedItems.length) {
      changes = this.changes.filter((cm) => cm.objectTypeId === group.objectTypeId);
      // Filter by item if applicable
      if (this.selectedTypeId === group.objectTypeId && group.canFilterByItem) {
        if (this.selectedItems.length === 1) {
          changes = changes.filter((cm) => cm.objectId === this.selectedItems[0].id);
        } else {
          multiSelection = true;
          changes = changes.filter((cm) => this.selectedItems.some((item) => cm.objectId === item.id));
        }
      }
    }

    // Then filter by field
    if (group.selectedFilter) {
      changes = changes.filter(
        (filter) => filter.values && filter.values.some((v) => v.fieldName === group.selectedFilter)
      );
    }

    changes = changes.sort((a, b) => {
      const t1 = a.dateOfChange.getTime();
      const t2 = b.dateOfChange.getTime();
      return group.ascending ? t1 - t2 : t2 - t1;
    });

    const changeHistoryRows = [];
    changes.forEach((cm) => {
      cm.changeHistoryRow = new ChangeHistoryRow();
      let label = '';
      if (multiSelection) {
        const selectedItem = this.selectedItems.find((item) => cm.objectId === item.id);
        label = selectedItem?.label;
      }
      this.load(cm.changeHistoryRow, cm, label);
      changeHistoryRows.push(cm.changeHistoryRow);
    });

    group.changeHistoryRows = changeHistoryRows;
  }

  protected translate(key: string) {
    return this.translation ? this.translation.translate('changeHistory.' + key) : key;
  }

  // this is the basic version of this, note that EstimateChangeHelper overrides this
  protected load(changeHistoryRow: ChangeHistoryRow, cm: ChangeModel, label = '') {
    changeHistoryRow.id = cm.id ?? Guid.create().toString();
    changeHistoryRow.dateOfChange = cm.dateOfChange;
    changeHistoryRow.userName = cm.userName;
    changeHistoryRow.userId = cm.userId;
    changeHistoryRow.objectTypeId = cm.objectTypeId;
    changeHistoryRow.objectId = cm.objectId;
    changeHistoryRow.rowTitle = label;
    changeHistoryRow.changeType = cm.changeType;
    changeHistoryRow.changeMethod = cm.changeMethod;

    // Hide Update per Tim
    if (cm.changeType !== ChangeType.Update) {
      changeHistoryRow.changeTypeText = cm.changeTypeText;
    }

    changeHistoryRow.changeMethodText = cm.changeMethodText;
    //changeHistoryRow.changedEntityDescripOrName = cm.changedEntityDescripOrName;

    let fieldChange = cm.values.find((v) => v.fieldName === cm.baseFieldName);

    if (fieldChange) {
      changeHistoryRow.baseEntry = new ChangeHistoryRowEntry(
        fieldChange.fieldDisplayName,
        fieldChange.formatFromValue(),
        fieldChange.formatToValue()
      );
    }

    let remainder = cm.values.filter((item) => item != fieldChange);

    if (cm.changeType == ChangeType.Update) {
      let recalcValues = remainder;

      if (recalcValues.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translate('recalculatedChanges')); //

        changeHistoryRow.expandedSections.push(expandedSection);
        recalcValues.forEach((fieldChange) => {
          let entryFromText = fieldChange.formatFromValue();
          let entryToText = fieldChange.formatToValue();
          expandedSection.entries.push(
            new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryFromText, entryToText)
          );
        });
      }
    } else if (cm.changeType == ChangeType.Add) {
      if (remainder.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translate('initialValues'));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach((fieldChange) => {
          let entryText = fieldChange.formatFromValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText));
        });
      }
    } else if (cm.changeType == ChangeType.Delete) {
      if (remainder.length) {
        let expandedSection = new ChangeHistoryRowSection(this.translate('existingValues'));

        changeHistoryRow.expandedSections.push(expandedSection);
        remainder.forEach((fieldChange) => {
          let entryText = fieldChange.formatFromValue();
          expandedSection.entries.push(new ChangeHistoryRowEntry(fieldChange.fieldDisplayName, entryText));
        });
      }
    }
  }

  public receiveChanges(changes: ChangeModel[]) {
    this.changes.push(...changes);
    this.updateChangesForGroups();
  }

  // For CM UI RAD only
  // TODO: Delete these two when change notification is ready
  public receiveChange(cm: ChangeModel) {
    this.changes.push(cm);
    this.updateChangesForGroups();
  }
}
