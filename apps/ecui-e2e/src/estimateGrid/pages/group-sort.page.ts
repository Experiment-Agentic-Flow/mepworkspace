import { element, by, browser, protractor } from 'protractor';
import { EstimateGridGlobals } from '../../globals/estimate-grid-globals';
import { SortTableUtil } from '../../common/utils/sort-table-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import {
  browserWaitUntilElementIsClickable,
  waitForTextToBePresentInElement
} from '../../common/utils/browser-wait-helper.util';
import { WBSServiceUtil } from '../../serviceHelper/wbs-service-helper.util';

const wbsServiceUtil = new WBSServiceUtil();

const jsonEstimateGridData = require('../testData/data.json');

export class GroupSortPage {
  static timeout = 30000;

  manageGroupSortIcon = element(by.id('ptb-groupSortSvg'));
  addGroupSortButton = element(by.id('addNewSortButton'));
  manageGroupSortPanel = element(by.id('sidePanel'));
  sortGroupRowRightPanel = element.all(by.id('addNewSortRow'));
  groupSortChips = element.all(by.css("div[id='group-expando-expandoRowItems'] div chip-lite-delete"));
  sortColumnAToZ = element(by.xpath("//div[contains(text(),'Sort Column A-Z')]"));
  sortColumnZToA = element(by.xpath("//div[contains(text(),'Sort Column Z-A')]"));
  selectedSortGroupByFieldLabels = element.all(by.css("div[id='selectedFieldlabel'] div span"));
  sortAscending = element.all(by.id('sortRow-ascendingIcon'));
  sortDescending = element.all(by.id('sortRow-descendingIcon'));
  groupByToggle = element.all(by.css("div[id*='toggleGroupingSwitch-'] i"));
  expandCollapseIconSortRow = element.all(by.css("div[id*='sortRow-expandCollapseIcon'] i"));
  chipLabel = element.all(by.css("div[id='group-expando-expandoRowItems'] div chip-lite-delete div div"));
  chipRow = element(by.id('chipListRow'));
  chipRemoveButton = element.all(by.className('ticons ticons-content_close chip-close-button'));
  rowHeaderCell = element.all(by.css("div[class*='wj-cell wj-header wj-'] div div"));
  isNewRow = element(by.id('fieldList'));
  fieldListDropdown = element(by.id('fieldListList'));

  public goupedList: [{ description: string; color: 'string' }];

  public async isManageGroupSortIconEnabled(): Promise<boolean> {
    return await this.manageGroupSortIcon.isEnabled();
  }

  public async clickManageGroupSort() {
    await this.manageGroupSortIcon.click();
  }

  public async clickAddGroupSort() {
    await this.addGroupSortButton.click();
  }

  public async isNewRowDisplayed(): Promise<boolean> {
    return await this.isNewRow.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async deleteGroupOrSortChip(index: number) {
    await this.chipRemoveButton.get(index).click();
  }

  public async deleteAllGroupSortChips() {
    await this.chipRemoveButton.each(async chip => {
      await chip.click();
    });
  }

  public async dragAndDropSortChip(indexNumberSource: number, indexNumberDestination: number) {
    await browser
      .actions()
      .mouseDown(await this.groupSortChips.get(indexNumberSource).getWebElement())
      .perform();
    await browser.waitForAngular();
    await browser
      .actions()
      .mouseMove(await this.groupSortChips.get(indexNumberDestination).getWebElement())
      .mouseMove(await this.groupSortChips.get(indexNumberDestination).getWebElement())
      .perform();
    await browser
      .actions()
      .mouseUp()
      .perform();
  }

  // public async generateMinorWBSTypeCodeFieldName(wbsHeaderName: string): Promise<string> {
  //   EstimateGridGlobals.minorWBSTypeCodeFieldName = '';
  //   await wbsServiceUtil.getWBSTypesByHeaderName(wbsHeaderName);
  //   const minorWBSTypeIndex = WBSGlobals.wbsTypes.length - 1;
  //   WBSGlobals.onlineWBSTypeCodeAndDesList.forEach(element => {
  //     if (
  //       element.includes(wbsHeaderName) &&
  //       element.includes('Code') &&
  //       element.includes(WBSGlobals.wbsTypes[minorWBSTypeIndex])
  //     ) {
  //       EstimateGridGlobals.minorWBSTypeCodeFieldName = element;
  //     }
  //   });
  //   return EstimateGridGlobals.minorWBSTypeCodeFieldName;
  // }

  public async getRowHeaderCellText(indexNumber: number): Promise<string> {
    return await this.rowHeaderCell.get(indexNumber).getText();
  }

  public async isGroupHeaderRowCollapsed(indexNumber: number): Promise<boolean> {
    const result = (await this.getRowHeaderCellText(indexNumber)).trim().split('');
    if (result[0] === '+') {
      return true;
    } else {
      return false;
    }
  }

  public async expandCollapseGroupHeader(rowHeaderCellIndexNumber: number) {
    const rowNumber = (await this.getRowHeaderCellText(rowHeaderCellIndexNumber)).trim().split('');
    await this.rowHeaderCell.get(rowHeaderCellIndexNumber).click();
    if (rowNumber[0] === '-') {
      await waitForTextToBePresentInElement(this.rowHeaderCell.get(rowHeaderCellIndexNumber), '+' + rowNumber[2]);
    } else if (rowNumber[0] === '+') {
      await waitForTextToBePresentInElement(this.rowHeaderCell.get(rowHeaderCellIndexNumber), '-' + rowNumber[2]);
    } else {
      await waitForTextToBePresentInElement(this.rowHeaderCell.get(rowHeaderCellIndexNumber), rowNumber[0]);
    }
  }

  public async expandCollapseAllGroupHeader() {
    this.rowHeaderCell.each(async cell => {
      const headerCellText = await cell.getText();
      const rowNumber = headerCellText.trim().split('');
      if (rowNumber[0] === '-') {
        await cell.click();
        await waitForTextToBePresentInElement(cell, '+' + rowNumber[2]);
      } else if (rowNumber[0] === '+') {
        await cell.click();
        await waitForTextToBePresentInElement(cell, '-' + rowNumber[2]);
      } else {
        await waitForTextToBePresentInElement(cell, rowNumber[0]);
      }
    });
  }

  public async getSelectedGroupSortLabelsFromRightPanel(): Promise<string[]> {
    const arr = [];
    await this.selectedSortGroupByFieldLabels.each(async label => {
      const text = await label.getText();
      arr.push(text);
    });
    return arr;
  }

  public async isSelectedSortFieldDisabledInTheFieldDropdown(selectedField: string): Promise<boolean> {
    const field = await element(by.xpath("//div[@title='" + selectedField + "']//parent::div[@id='field-row']"));
    return await field.isEnabled();
  }

  public async getListOfGroupSortChips(): Promise<string[]> {
    EstimateGridGlobals.listOfSortGroupChips = [];
    await this.chipLabel.each(async option => {
      const text = await option.getText();
      EstimateGridGlobals.listOfSortGroupChips.push(text);
    });
    return EstimateGridGlobals.listOfSortGroupChips;
  }

  public async isFieldListDropdownDisplayed(): Promise<boolean> {
    return await this.fieldListDropdown.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isManageGroupSortPanelDisplayed(): Promise<boolean> {
    return await this.manageGroupSortPanel.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getGroupSortRowCount(): Promise<number> {
    return await this.sortGroupRowRightPanel.count();
  }

  public async clickSortColumnAToZ() {
    await this.sortColumnAToZ.click();
  }

  public async clickSortColumnZToA() {
    await this.sortColumnZToA.click();
  }

  public dynamicSort(property: string) {
    let sortOrder = 1;
    if (property[0] === '-') {
      sortOrder = -1;
      property = property.substr(1);
    }
    return (a, b) => {
      let result = 0;
      if (typeof a[property] === 'string' && typeof b[property] === 'string') {
        result = SortTableUtil.compareStrings(a[property], b[property]);
      } else {
        result = a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
      }
      return result * sortOrder;
    };
  }

  public sortMultiple(sortInfo: string[]) {
    const props = sortInfo;
    return (obj1, obj2) => {
      let i = 0;
      let result = 0;
      const numberOfProperties = props.length;
      while (result === 0 && i < numberOfProperties) {
        result = this.dynamicSort(props[i])(obj1, obj2);
        i++;
      }
      return result;
    };
  }

  public async dynamicSortMultiple(estItems, sortInfo: string[]) {
    const arr = await estItems.slice(0);
    await arr.sort(this.sortMultiple(sortInfo));
    return await arr;
  }

  public async getSortInfoFromRightPanel(): Promise<string[]> {
    await this.clickManageGroupSort();
    EstimateGridGlobals.sortInfo = [];
    await this.selectedSortGroupByFieldLabels.each(async field => {
      const text = await field.getText();
      const descendingIcon = await element(by.xpath("//div[contains(@id,'sortDescending-" + text + "')]//child::i"));
      let result;
      try {
        result = await descendingIcon.getAttribute('class');
      } catch (error) {}
      if (result === 'ticons ticons-sort_decending sort-icon sort-selected') {
        const prefix = '-';
        const resultantStr = prefix.concat(text);
        EstimateGridGlobals.sortInfo.push(resultantStr);
      } else {
        EstimateGridGlobals.sortInfo.push(text);
      }
    });
    return EstimateGridGlobals.sortInfo;
  }

  public async clickExpandCollapseSortRowBySelectedFieldName(selectedField: string) {
    const elementId = 'expandCollapseIcon-' + selectedField;
    const elem = await element(by.css("i[id='" + elementId + "']"));
    await elem.click();
  }

  public async clickSortAscending(selectedField: string) {
    const elementId = 'sortAscending-' + selectedField;
    const elem = await element(by.css("i[id='" + elementId + "']"));
    await browserWaitUntilElementIsClickable(elem, GroupSortPage.timeout);
    await elem.click();
  }

  public async clickSortDescending(selectedField: string) {
    const elementId = 'sortDescending-' + selectedField;
    const elem = await element(by.css("div[id='" + elementId + "']"));
    await elem.click();
  }

  public async isSortAscendingIconInSelectedState(index: number): Promise<boolean> {
    const result = await this.sortAscending.get(index).getAttribute('class');

    if (result === 'ticons ticons-sort_ascending sort-icon sort-selected') {
      return true;
    } else {
      return false;
    }
  }

  public async isSortAscendingIconSelectedForAllTheExistingFields(): Promise<boolean> {
    const results: boolean[] = [];
    await this.sortAscending.each(async icon => {
      const result = await icon.getAttribute('class');
      results.push(result === 'ticons ticons-sort_ascending sort-icon sort-selected');
    });
    return results.every(result => result === true);
  }

  public async turnOnOrOffGroupByToggle(index: number) {
    await this.groupByToggle.get(index).click();
  }

  public async turnOnOrOffAllGroupByToggles() {
    await this.groupByToggle.each(async toggle => {
      await toggle.click();
    });
  }

  public async isGroupByToggleEnabled(index: number): Promise<boolean> {
    const result = await this.groupByToggle.get(index).getAttribute('class');

    if (result === 'ticons ticons-toggle_on col-auto toggle-icon') {
      return true;
    } else {
      return false;
    }
  }

  public async clickExpandCollapseSortRow(index: number) {
    await this.expandCollapseIconSortRow.get(index).click();
  }

  public async isSortGroupRowExpanded(index: number): Promise<boolean> {
    const result = await this.expandCollapseIconSortRow.get(index).getAttribute('class');

    if (result === 'cursor-pointer ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async areAllTheSortGroupRowsExpanded(): Promise<boolean> {
    const results: boolean[] = [];
    await this.expandCollapseIconSortRow.each(async icon => {
      const result = await icon.getAttribute('class');
      results.push(result === 'cursor-pointer ticons ticons-chevron_down');
    });
    return results.every(result => result === true);
  }
}
