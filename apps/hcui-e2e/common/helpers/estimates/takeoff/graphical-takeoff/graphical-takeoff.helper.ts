import { browser } from 'protractor';
import { GraphicalTakeoffPage } from '../../../../../page-models/estimates/takeoff/graphical-takeoff.page';
import { AnnotationHelper } from '../../../common/annotations.helper';

export class GraphicalTakeoffHelper {
  constructor() {
    this.GraphicalTakeoffPage = new GraphicalTakeoffPage();
  }

  GraphicalTakeoffPage: GraphicalTakeoffPage;

  public async AddAnyGraphicalTakeoff(scale, takeoffList, item, size, xArray, yArray) {
    await this.GraphicalTakeoffPage.ClickChooseAScaleDropdown();
    await this.GraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(scale);
    await this.GraphicalTakeoffPage.ClickSetScaleButton();
    await this.GraphicalTakeoffPage.ClickStartTakeoffButton();
    await browser.sleep(1000);
    await this.GraphicalTakeoffPage.ClickItemInSelectItemDropdown(takeoffList);
    await browser.sleep(2000);
    await this.GraphicalTakeoffPage.ClickItemInItemDropdown(item);
    await browser.sleep(1000);
    await this.GraphicalTakeoffPage.ClickSizeInSizeDropdown(size);
    await new AnnotationHelper().MoveMouseToXYCoordLeftClick(xArray[0], xArray[1], yArray[0], yArray[1]);
    await this.GraphicalTakeoffPage.ClickDoneButton();
  }
} // end GraphicalTakeoffHelper
