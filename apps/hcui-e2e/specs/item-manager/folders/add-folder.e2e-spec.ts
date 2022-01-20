import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as commonResources from '../../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as itemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';
import { ItemLibraryPage } from '../../../page-models/item-manager/item-library/item-library.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

describe('Add Folder', () => {
  const _itemLibraryPage = new ItemLibraryPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _leftHandMenuPage = new LeftHandMenuPage();
  const _modalPage = new ModalPage();
  const _modalHelper = new ModalHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await new CustomerHelper().AreYouOnTheCustomersPage())) {
      await _navigationHelper.ItemManager();
    } else {
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
      await _leftHandMenuPage.ClickMyContentLink();
    }
  });

  beforeEach(async () => {
    await _itemManagerHelper.DisplayAddNewFolderModal();
    await browser.sleep(500);
  });

  afterEach(async () => {
    await _itemManagerHelper.DeleteAllFoldersDisplayed();
    await browser.sleep(500);
    await _itemManagerHelper.DeleteAllItemListsDisplayed();
    await browser.sleep(500);
    await _leftHandMenuPage.ClickMyContentLink();
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Modal Window - Element Requirements Scenarios', () => {
    it('Folder Name textbox character length', async () => {
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _modalPage.GetTextboxLength()).toBe(itemManagerResources.ModalTextboxMaxLength);
      await _modalPage.ClickCancelButton();
    });

    it('Cancel button is enabled', async () => {
      await _modalPage.ClickCancelButton();
      await browser.sleep(500);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(false);
    });

    it('Add Folder button is disabled', async () => {
      await _modalPage.ClickSubmitButton();

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(true);
      await _modalPage.ClickCancelButton();
    });
  });

  describe('Add Folder - Folder Name Scenarios', () => {
    afterEach(async () => {
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
    });

    it('Single alpha', async () => {
      const alphaSingle = await commonResources.AlphaSingle;
      await _modalHelper.AddNewFolder(alphaSingle);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaSingle);
    });

    it('Single numeric', async () => {
      const numericSingle = commonResources.NumericSingle;
      await _modalHelper.AddNewFolder(numericSingle);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(numericSingle);
    });

    it('Special characters', async () => {
      const specialCharacters = commonResources.SpecialCharacters;
      await _modalHelper.AddNewFolder(specialCharacters);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(specialCharacters);
    });

    it('Alphanumeric short', async () => {
      const alphaNumericShort = commonResources.AlphaNumericShort;
      await _modalHelper.AddNewFolder(alphaNumericShort);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaNumericShort);
    });

    it('Alphanumeric long', async () => {
      const alphaNumericLong = itemManagerResources.AlphaNumericLong.replace(
        '{param1}',
        commonResources.NumericSingle
      ).replace('{param2}', itemManagerResources.Folder);
      await _modalHelper.AddNewFolder(alphaNumericLong);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaNumericLong);
    });
  });
});
