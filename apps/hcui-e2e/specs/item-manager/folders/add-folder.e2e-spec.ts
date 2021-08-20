import { browser } from 'protractor/built';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as commonResources from '../../../common/resources/common.resources.json';
import * as itemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ItemLibraryPage } from '../../../page-models/item-manager/item-library/item-library.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

describe('Add Folder', () => {
  const _customerHelper = new CustomerHelper();
  const _itemLibraryPage = new ItemLibraryPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _modalPage = new ModalPage();
  const _modalHelper = new ModalHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.ItemManager();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    }
  });

  beforeEach(async () => {
    await _itemManagerHelper.DisplayAddNewFolderModal();
    await browser.sleep(500);
  });

  afterEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Modal Window - Element Requirements Scenarios', () => {
    it('Folder Name textbox character length', async () => {
      expect(await _modalPage.GetTextboxLength()).toBe(itemManagerResources.ModalTextboxMaxLength);
    });

    it('Cancel button is enabled', async () => {
      await _modalPage.ClickCancelButton();
      await browser.sleep(500);
      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(false);
    });

    it('Add Folder button is disabled', async () => {
      await _modalPage.ClickSubmitButton();
      expect(await _modalPage.IsNewFolderModalDisplayed()).toBe(true);
    });
  });

  describe('Add Folder - Folder Name Scenarios', () => {
    afterEach(async () => {
      await _itemManagerHelper.Cleanup();
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    });

    it('Single alpha', async () => {
      const alphaSingle = await commonResources.AlphaSingle;
      await _modalHelper.AddNewFolder(alphaSingle);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaSingle);
    });

    it('Single numeric', async () => {
      const numericSingle = commonResources.NumericSingle;
      await _modalHelper.AddNewFolder(numericSingle);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(numericSingle);
    });

    it('Special characters', async () => {
      const specialCharacters = commonResources.SpecialCharacters;
      await _modalHelper.AddNewFolder(specialCharacters);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(specialCharacters);
    });

    it('Alphanumeric short', async () => {
      const alphaNumericShort = commonResources.AlphaNumericShort;
      await _modalHelper.AddNewFolder(alphaNumericShort);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaNumericShort);
    });

    it('Alphanumeric long', async () => {
      const alphaNumericLong = itemManagerResources.AlphaNumericLong.replace(
        '{param1}',
        commonResources.NumericSingle
      ).replace('{param2}', itemManagerResources.Folder);
      await _modalHelper.AddNewFolder(alphaNumericLong);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaNumericLong);
    });
  });
});
