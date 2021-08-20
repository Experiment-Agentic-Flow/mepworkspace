import { browser } from 'protractor/built';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as commonResources from '../../../common/resources/common.resources.json';
import * as itemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ItemLibraryPage } from '../../../page-models/item-manager/item-library/item-library.page';
import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

describe('Add Item List', () => {
  const _customerHelper = new CustomerHelper();
  const _itemLibraryPage = new ItemLibraryPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _itemManagerPage = new ItemManagerPage();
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
    await _itemManagerHelper.DisplayAddNewItemListModal();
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
    it('Item List Name textbox character length', async () => {
      expect(await _modalPage.GetTextboxLength()).toBe(itemManagerResources.ModalTextboxMaxLength);
    });

    it('Cancel button is enabled', async () => {
      await _modalPage.ClickCancelButton();
      expect(await _modalPage.IsNewItemListModalDisplayed()).toBe(false);
    });

    it('Add Item List button is disabled', async () => {
      await _modalPage.ClickSubmitButton();
      expect(await _modalPage.IsNewItemListModalDisplayed()).toBe(true);
    });
  });

  describe('Add Item List - Item List Name Scenarios', () => {
    afterEach(async () => {
      await _itemManagerPage.ClickDeleteButton();
      await browser.sleep(500);
      await _itemManagerPage.ClickDeleteButtonPopup();
      await browser.sleep(500);
    });

    it('Single alpha', async () => {
      const alphaSingle = commonResources.AlphaSingle;
      await _modalHelper.AddNewItemList(alphaSingle);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(alphaSingle);
    });

    it('Single numeric', async () => {
      const numericSingle = commonResources.NumericSingle;
      await _modalHelper.AddNewItemList(numericSingle);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(numericSingle);
    });

    it('Special characters', async () => {
      const specialCharacters = commonResources.SpecialCharacters;
      await _modalHelper.AddNewItemList(specialCharacters);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(specialCharacters);
    });

    it('Alphanumeric short', async () => {
      const alphaNumericShort = commonResources.AlphaNumericShort;
      await _modalHelper.AddNewItemList(alphaNumericShort);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(alphaNumericShort);
    });

    it('Alphanumeric long', async () => {
      const alphaNumericLong = itemManagerResources.AlphaNumericLong.replace(
        '{param1}',
        commonResources.NumericSingle
      ).replace('{param2}', itemManagerResources.ItemList);
      await _modalHelper.AddNewItemList(alphaNumericLong);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(alphaNumericLong);
    });
  });
});
