// Helper file to make estimate.component.spec.ts shorter
import { GridCellType } from '@hcworkspace/ecui/ui-common';
import { ContextMenu, ContextMenuCommand } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import {
  CommandRouter,
  ViewConditionInfo,
  ViewSortInfo,
  ViewTableRowsChangedReason,
} from '@hcworkspace/ecui/ui-common';
import { DataType, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimateComponent } from '../../..';
import { EstimateItem } from '../../..';
import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import { WbsType } from '../../data/WbsType';
import { WbsItem } from '../../data/WbsItem';
import { WbsItemFlags } from '../../data/WbsItemFlags';

// It's similar to .NET UT
// Another way is to add secondary spec files which use the same EstimateComponent
// The primary spec file will export beforeEach functions for secondary to use, so that they have the same setup
// For the primary, it'd better to use consistent stubs like WbsServiceStub to avoid the copy-and-paste problem
function onAlternateItemCheckedTest(component: EstimateComponent) {
  const estimate = component.estimate;
  let wbsHierarchy = new WbsHierarchy(estimate, 'hierId1', 'EstWbsHier');
  let wbsType = new WbsType(estimate, 'wbsTypeId1', 'EstWbs', 'EstWbs');
  let wbsItem = new WbsItem(estimate, 'wbsItemId1', '3000', 'Concrete', wbsType);
  wbsHierarchy.wbsTypeClient = wbsType.wbsTypeClient = WbsTypeClients.estimate;
  wbsType.clientId = estimate.id;
  wbsType.wbsItems.add(wbsItem);
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  estimate.wbsHierarchies.add(wbsHierarchy);
  estimate.wbsTypes.add(wbsType);
  estimate.wbsItems.add(wbsItem);
  wbsItem.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;

  component.onAlternateItemChecked([{ id: 'wbsItemId1', checked: false }]);

  estimate.estimateInfo.sections.wbs.alternateWbsTypeIds = [wbsHierarchy.id];
  component.updateEstimateInfo({ fieldName: component.fieldNameForAlternateIds, oldValue: [] });
  expect(estimate.alternateWbsTypeCodes).toEqual([wbsType.code]);

  // Coverage
  const menu = {
    selectedItem: new ContextMenuCommand(
      'spreadsheetRowCell.ClipboardCopy',
      'Copy',
      new CommandRouter(),
      GridCellType.ColumnHeader
    ),
  } as ContextMenu;
  component.contextMenuItemClicked(menu);
  menu.selectedItem.name = 'spreadsheetRowCell.ClipboardCut';
  menu.selectedItem.caption = 'Cut';
  component.contextMenuItemClicked(menu);
}

function applyRequiredUpdatesTest(component: EstimateComponent) {
  component.updatesRequired.updateAlternateActivation = true;
  component.updatesRequired.refreshGrid = true;
  component.updatesRequired.refreshGridReasonSorts = true;
  component.updatesRequired.calculateTotalsPage = true;

  component.applyRequiredUpdates();

  expect(component.updatesRequired.updateAlternateActivation).toBeFalsy();
  expect(component.updatesRequired.refreshGrid).toBeFalsy();
  expect(component.updatesRequired.refreshGridReasonSorts).toBeFalsy();
  expect(component.updatesRequired.calculateTotalsPage).toBeFalsy();

  component.updatesRequired.refreshGrid = true;
  component.updatesRequired.refreshGridReasonConditions = true;
  component.applyRequiredUpdates();

  expect(component.updatesRequired.refreshGrid).toBeFalsy();
  expect(component.updatesRequired.refreshGridReasonConditions).toBeFalsy();
}

function gridNeedsRefreshForWbsChangeTest(component: EstimateComponent) {
  const view = component.viewState.getViewInfo();
  view.sorts = [new ViewSortInfo(EstimateItem.typeId, 'wbsItemsByCode.code', 'Code', DataType.String)];
  let needy = component.gridNeedsRefreshForWbsChange(undefined, ChangeType.Update);
  expect(needy.reason).toBe(ViewTableRowsChangedReason.sorts);
  expect(needy.needsRefresh).toBeTruthy();

  view.conditions = [new ViewConditionInfo(EstimateItem.typeId, 'wbsItemsByCode.code', 'Code', DataType.String)];
  needy = component.gridNeedsRefreshForWbsChange(undefined, ChangeType.Update);
  expect(needy.needsRefresh).toBe(true);
  expect(needy.reason).toBe(ViewTableRowsChangedReason.conditions);

  view.conditions.clear();
  const wt = new WbsType(component.estimate, '1', 'EstWbs', 'EstWbs');
  view.sorts = [new ViewSortInfo(EstimateItem.typeId, `wbsItemsByCode.${wt.code}.code`, wt.name, DataType.String)];
  needy = component.gridNeedsRefreshForWbsChange([wt], ChangeType.Update);
  expect(needy.needsRefresh).toBe(true);
  expect(needy.reason).toBe(ViewTableRowsChangedReason.sorts);

  view.conditions = [
    new ViewConditionInfo(EstimateItem.typeId, `wbsItemsByCode.${wt.code}.code`, wt.name, DataType.String),
  ];
  needy = component.gridNeedsRefreshForWbsChange([wt], ChangeType.Update);
  expect(needy.needsRefresh).toBe(true);
  expect(needy.reason).toBe(ViewTableRowsChangedReason.conditions);
}

function wbsItemAddedUpdatedDeletedTest(component: EstimateComponent) {
  const wbsHierarchy = new WbsHierarchy(component.estimate, 'hierId1', 'EstWbsHier');
  const wbsType = new WbsType(component.estimate, '1', 'EstWbs', 'EstWbs');
  wbsType.wbsHierarchy = wbsHierarchy;
  wbsHierarchy.wbsTypes.push(wbsType);
  component.estimate.wbsHierarchies.add(wbsHierarchy);
  component.estimate.wbsTypes.add(wbsType);
  component.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds = [wbsHierarchy.id];

  const view = component.viewState.getViewInfo();
  const refreshGridSpy = jest.spyOn(component.viewState, 'refreshGrid');
  const wbsFieldPrefix = EstimateItem.composeWbsItemFieldName(wbsType);

  // Conditions branch: view condition matches the wbs type field
  view.conditions = [
    new ViewConditionInfo(EstimateItem.typeId, `${wbsFieldPrefix}.code`, wbsType.name, DataType.String),
  ];
  view.sorts = [];
  component.refreshOnWbsItemAddedUpdatedDeleted(wbsType.id, undefined, ChangeType.Delete);
  expect(refreshGridSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.conditions);

  // Sorts branch: view sort matches the wbs type field
  refreshGridSpy.mockClear();
  view.conditions.clear();
  view.sorts = [new ViewSortInfo(EstimateItem.typeId, `${wbsFieldPrefix}.code`, wbsType.name, DataType.String)];
  component.refreshOnWbsItemAddedUpdatedDeleted(wbsType.id, undefined, ChangeType.Delete);
  expect(refreshGridSpy).toHaveBeenCalledWith(ViewTableRowsChangedReason.sorts);
}

// Test run for WBS and alternate of EstimateComponent
// Prefer function to static class
export function estWbsAlterTests(component: EstimateComponent) {
  onAlternateItemCheckedTest(component);
  applyRequiredUpdatesTest(component);
  gridNeedsRefreshForWbsChangeTest(component);
  wbsItemAddedUpdatedDeletedTest(component);
}

// This file is a helper module used by estimate.component.spec.ts.
// Jest requires at least one test per spec file.
it('est-wbs-alt helper module loaded', () => {
  expect(estWbsAlterTests).toBeDefined();
});
