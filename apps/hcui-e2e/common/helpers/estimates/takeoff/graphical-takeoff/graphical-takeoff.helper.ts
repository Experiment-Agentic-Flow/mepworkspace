import { browser } from 'protractor';
import { GraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/graphical-takeoff.page';
import * as SearchTopaz from '../../../../resources/estimates/takeoff/searchTopaz/search-topaz.resources.json';
import { AnnotationHelper } from '../../../common/annotations.helper';

export class GraphicalTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.GraphicalTakeoffPage = new GraphicalTakeoffPage();
  }

  AnnotationHelper: AnnotationHelper;
  GraphicalTakeoffPage: GraphicalTakeoffPage;

  public async AddAnyGraphicalTakeoff(scale, takeoffList, item, size, xArray, yArray) {
    await this.SelectScaleAndClickStartTakeoff(scale);
    await this.GraphicalTakeoffPage.ClickItemInSelectItemDropdown(takeoffList);
    await browser.sleep(2000);
    await this.GraphicalTakeoffPage.ClickItemInItemDropdown(item);
    await browser.sleep(1000);
    await this.GraphicalTakeoffPage.ClickSizeInSizeDropdown(size);
    await this.AnnotationHelper.MoveMouseToXYCoordLeftClick(xArray[0], xArray[1], yArray[0], yArray[1]);
    await this.GraphicalTakeoffPage.ClickDoneButton();
  }

  public async AddAnyGraphicalTakeoffWithSearch(
    scale,
    takeoffList,
    itemToSearch,
    pageNumber,
    itemToSelect,
    xArray,
    yArray
  ) {
    await this.SelectScaleAndClickStartTakeoff(scale);
    await this.GraphicalTakeoffPage.ClickSearchAndCreateItemLink();
    await this.GraphicalTakeoffPage.EnterValueInSearchTrimbleDatabaseTextbox(itemToSearch);
    await this.GraphicalTakeoffPage.ClickSearchButton();
    await this.GraphicalTakeoffPage.ClickPageNumber(pageNumber);
    await this.GraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(10000);
    await this.GraphicalTakeoffPage.ClickItemDescriptionReturned(itemToSelect);
    await this.GraphicalTakeoffPage.ClickTakeoffItemButton();
    await browser.sleep(3000);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await this.GraphicalTakeoffPage.ClickDoneButton();
  }

  public async SearchForManufacturers(scale, takeoffList, itemToSearch) {
    await this.SelectScaleAndClickStartTakeoff(scale);
    await browser.sleep(2000);
    await this.GraphicalTakeoffPage.ClickSearchAndCreateItemLink();
    await browser.sleep(2000);
    await this.GraphicalTakeoffPage.EnterValueInSearchTrimbleDatabaseTextbox(itemToSearch);
    await this.GraphicalTakeoffPage.ClickSearchButton();
    if (itemToSearch === SearchTopaz.TrimbleGeneric) {
      // needed because its taking roughly 3 minutes to get the results back
      // and if you have too long a timeout in the BrowserWaitUntilInvisibilityOf it throws error:
      // Failed: EADDRINUSE connect EADDRINUSE 127.0.0.1:53696
      // which results in a hung test that never cleans up and keeps the window open
      await browser.sleep(90000);
    }
    await this.GraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(90000);
  }

  public async SearchForManufacturersAndFilter(scale, takeoffList, itemToSearch) {
    await this.SearchForManufacturers(scale, takeoffList, itemToSearch);
    await this.GraphicalTakeoffPage.ClickManufacturerFilterIcon();
    await this.GraphicalTakeoffPage.WaitForBusySpinnerInSearchToDisappear(90000);
  }

  public async SelectScaleAndClickStartTakeoff(scale) {
    await this.GraphicalTakeoffPage.ClickChooseAScaleDropdown();
    await browser.sleep(1000);
    await this.GraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await browser.sleep(1000);
    await this.GraphicalTakeoffPage.ClickSetScaleButton();
    await browser.sleep(1000);
    await this.GraphicalTakeoffPage.ClickStartTakeoffButton();
    await browser.sleep(5000);
  }
} // end GraphicalTakeoffHelper
