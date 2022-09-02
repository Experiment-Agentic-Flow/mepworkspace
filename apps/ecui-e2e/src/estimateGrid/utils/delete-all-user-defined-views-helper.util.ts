import { browser } from 'protractor';
import { waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
import { EstimateGridPage } from '../../estimateGrid/pages/estimate-grid.page';

const estimateGridPage = new EstimateGridPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonEstimateGridData = require('../testData/data.json');

export class DeleteAllUserDefinedViewsUtil {
  public async deleteAllUserDefinedViews(): Promise<void> {
    await estimateGridPage.clickAvailableViewsCombobox();
    const result = await estimateGridPage.isExpandCollapseIconOfUserDefinedViewsDisplayed();
    if (result === true) {
      await estimateGridPage.expandUserDefinedViews();
      await estimateGridPage.userDefinedViewsOptions.count().then(async userDefinedViewListCount => {
        await estimateGridPage.clickAvailableViewsCombobox();
        if (userDefinedViewListCount > 0) {
          for (let i = userDefinedViewListCount; i > 0; i--) {
            await estimateGridPage.clickAvailableViewsCombobox();
            await estimateGridPage.expandUserDefinedViews();
            await estimateGridPage.clickUserDefinedView(0);
            await estimateGridPage.clickCancelButtonConfirmSaveModal();
            await estimateGridPage.clickDeleteViewOptionFromManageViews();
            await browser.driver
              .switchTo()
              .activeElement()
              .sendKeys(jsonCommon.textInput.delete);
            await estimateGridPage.clickViewPopupOkButton();
            await waitForTextToBePresentInElement(estimateGridPage.snackbar, jsonEstimateGridData.snackbarText.viewDelete);
            await browser.sleep(4000);
          }
        }
      });
    }
    else {
      await estimateGridPage.clickAvailableViewsCombobox();
    }
  }
}
