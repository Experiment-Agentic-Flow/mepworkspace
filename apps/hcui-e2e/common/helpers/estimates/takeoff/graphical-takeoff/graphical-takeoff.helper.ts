import { browser } from 'protractor';
import { GraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/graphical-takeoff.page';
import { AnnotationHelper } from '../../../common/annotations.helper';

export class GraphicalTakeoffHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.GraphicalTakeoffPage = new GraphicalTakeoffPage();
  }

  AnnotationHelper: AnnotationHelper;
  GraphicalTakeoffPage: GraphicalTakeoffPage;

  public async AddAnyGraphicalTakeoff(scale, takeoffList, item, size, xArray, yArray) {
    await this.SelectScaleAndClickStartTakeoff(scale, takeoffList);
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
    await this.SelectScaleAndClickStartTakeoff(scale, takeoffList);
    await this.GraphicalTakeoffPage.ClickSearchAndCreateItemLink();
    await this.GraphicalTakeoffPage.EnterValueInSearchTrimbleDatabaseTextbox(itemToSearch);
    await this.GraphicalTakeoffPage.ClickSearchButton();
    await this.GraphicalTakeoffPage.ClickPageNumber(pageNumber);
    await this.GraphicalTakeoffPage.ClickItemDescriptionReturned(itemToSelect);
    await this.GraphicalTakeoffPage.ClickUseSelectedItemButton();
    await browser.sleep(3000);
    await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
    await this.GraphicalTakeoffPage.ClickDoneButton();
  }

  private async SelectScaleAndClickStartTakeoff(scale, takeoffList) {
    await this.GraphicalTakeoffPage.ClickChooseAScaleDropdown();
    await this.GraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await this.GraphicalTakeoffPage.ClickSetScaleButton();
    await this.GraphicalTakeoffPage.ClickStartTakeoffButton();
    await browser.sleep(5000);
    await this.GraphicalTakeoffPage.ClickItemInSelectItemDropdown(takeoffList);
    await browser.sleep(2000);
  }
} // end GraphicalTakeoffHelper
