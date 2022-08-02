import { element, by } from 'protractor';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilElementIsClickable
} from '../../common/utils/browser-wait-helper.util';
import { EstimateGridGlobals } from '../../globals/estimate-grid-globals';

const jsonEstimateGridData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class EstimateRightPanelPage {
  static timeout = 30000;

  sidePanel = element(by.id('Panel'));
  estimateWBSSelected = element(by.css("div[class='centerVertical columnIcon selected']"));
  estimateWBSIcon = element(by.id('ptb-estimateWbsButton'));
  sidePanelTitle = element(by.css("div[class='col panel-title']"));
  estimateInfoIcon = element(by.id('ptb-estimateInfoButton'));
  closeButtonRightPanel = element(by.id('closeButton'));

  public async clickEstimateWBSIconFromRightPanel() {
    await browserWaitUntilVisibilityOf(EstimateGridGlobals.estimateNameTitle, EstimateRightPanelPage.timeout);
    await browserWaitUntilVisibilityOf(this.estimateWBSIcon, EstimateRightPanelPage.timeout);
    await this.estimateWBSIcon.click();
  }

  public async clickEstimateInfoIconFromRightPanel() {
    await browserWaitUntilVisibilityOf(EstimateGridGlobals.estimateNameTitle, EstimateRightPanelPage.timeout);
    await browserWaitUntilElementIsClickable(this.estimateInfoIcon, EstimateRightPanelPage.timeout);
    await this.estimateInfoIcon.click();
  }

  public async isEstimateRightPanelDisplayed(): Promise<boolean> {
    return await this.sidePanel.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getSidePanelTitle(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.sidePanelTitle, EstimateRightPanelPage.timeout);
    return await this.sidePanelTitle.getText();
  }

  public async isAMenuIconInSelectedState(menuIconName: string): Promise<boolean> {
    let menuIcon;

    if (menuIconName === jsonEstimateGridData.rightPanel.estimateInfoPanelTitle) {
      menuIcon = element(
        by.xpath(
          "//div[@id='ptb-estimateInfoButton']//parent::icon-button//parent::div[contains(@class,'centerVertical columnIcon')]"
        )
      );
    } else if (menuIconName === jsonEstimateGridData.rightPanel.estimateWBSLevelPanelTitle) {
      menuIcon = element(
        by.xpath(
          "//div[@id='ptb-estimateWbsButton']//parent::icon-button//parent::div[contains(@class,'centerVertical columnIcon')]"
        )
      );
    } else {
      menuIcon = element(
        by.xpath(
          "//div[@id='ptb-groupSortButton']//parent::icon-button//parent::div[contains(@class,'centerVertical columnIcon')]"
        )
      );
    }
    const result = await menuIcon.getCssValue('border-left');

    if (result === jsonCommon.colorCodeRgb.selectedMenuIconBorder) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.selectedMenuIconBorder) {
      return true;
    } else {
      return false;
    }
  }

  public async clickXButtonRightPanel() {
    await this.closeButtonRightPanel.click();
  }
}
