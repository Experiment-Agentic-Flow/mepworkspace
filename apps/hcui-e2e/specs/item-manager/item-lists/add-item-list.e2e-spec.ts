import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as commonResources from '../../../common/resources/common.resources.json';
import * as itemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { ItemLibraryPage } from '../../../page-models/item-manager/item-library/item-library.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

export var _navigationHelper: NavigationHelper = new NavigationHelper();
export var _itemLibraryPage: ItemLibraryPage = new ItemLibraryPage();
export var _modalPage: ModalPage = new ModalPage();
export var _modalHelper: ModalHelper = new ModalHelper();

describe('Add Item List', () => {
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.ItemManager();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    }
  });

  beforeEach(async () => {
    await new ItemManagerHelper().DisplayAddNewItemListModal();
  });

  afterEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
  });

  describe('Modal Window - Element Requirements Scenarios', () => {
    it('Test01 Modal window - Item List Name textbox character length', async () => {
      expect(await _modalPage.GetTextboxLength()).toBe(itemManagerResources.ModalTextboxMaxLength);
    });

    it('Test02 Modal window - Cancel button is enabled', async () => {
      await _modalPage.ClickCancelButton();
      expect(_modalPage.IsNewItemListModalDisplayed()).toBe(false);
    });

    it('Test03 Modal window - Add Item List button is disabled', async () => {
      await _modalPage.ClickSubmitButton();
      expect(_modalPage.IsNewItemListModalDisplayed()).toBe(true);
    });
  });

  describe('Add Takeoff List - Takeoff List Name Scenarios', () => {
    it('Test04 Add Item List - single alpha character', async () => {
      let alphaSingle = commonResources.AlphaSingle;
      await _modalHelper.AddNewItemList(alphaSingle);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(alphaSingle);
    });

    it('Test05 Add Item List - single numeric character', async () => {
      let numericSingle = commonResources.NumericSingle;
      await _modalHelper.AddNewItemList(numericSingle);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(numericSingle);
    });

    it('Test06 Add Item List - special characters', async () => {
      let specialCharacters = commonResources.SpecialCharacters;
      await _modalHelper.AddNewItemList(specialCharacters);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(specialCharacters);
    });

    it('Test07 Add Item List - alphanumeric characters - short', async () => {
      let alphaNumericShort = commonResources.AlphaNumericShort;
      await _modalHelper.AddNewItemList(alphaNumericShort);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(alphaNumericShort);
    });

    it('Test08 Add Takeoff List - alphanumeric characters - long', async () => {
      let alphaNumericLong = itemManagerResources.AlphaNumericLong.replace(
        '{param1}',
        commonResources.NumericSingle
      ).replace('{param2}', itemManagerResources.ItemList);
      await _modalHelper.AddNewItemList(alphaNumericLong);
      expect(await _itemLibraryPage.GetActiveItemListName()).toBe(alphaNumericLong);
    });
  });
});
