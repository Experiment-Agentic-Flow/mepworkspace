import { by, element } from 'protractor';
import { Common } from '../utils/common.util';

const jsonCostLibraryItem = require('../testData/costLibraryItemData.json');

const common = new Common();

export class ItemsAssemblies {
    costLibrariesLink = element(by.css("a[id='bcrumb0'][href='/libraries']"));
    costLibrarySystemLevelTablesHeader = element(by.id("title-header-text"));
    costLibraryLink = element(by.id("bcrumb0"));
    costLibraryName = element(by.id("bcrumb1"));
    gearIcon = element(by.id("settingsSvg"));
    toolTipGearIcon = element(by.id("settingsButton"));
    gridFormViewIcon = element(by.id("gridonSvg"));
    toolTipGridFormViewIcon = element(by.id("gridon"));
    filterIcon = element(by.id("filterSvg"));
    toolTipFilterIcon = element(by.id("filterButton"));
    addButton = element(by.id("add-itemButton"));

    // Method to verify the presence of gear, Tile view and filter icons
    verifyThePresenceOfGearTileViewFilterIcons(): any {
        expect(this.gearIcon.isDisplayed()).toBeTruthy();
        expect(this.gridFormViewIcon.isDisplayed()).toBeTruthy();
        expect(this.filterIcon.isDisplayed()).toBeTruthy();
    }

    //Method to verify the presence of tooltip on hovering over gear, Tile view and filter icons
    verifyThePresenceOfTooltipOnHover(): any {
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.toolTipGearIcon, 'title', jsonCostLibraryItem.tooltip.gearIcon);
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.toolTipGridFormViewIcon, 'title', jsonCostLibraryItem.tooltip.tileIcon);
        common.retrieveElementAttributeValueAndCompareItWithExpected(this.toolTipFilterIcon, 'title', jsonCostLibraryItem.tooltip.filterIcon);
    }
}