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

describe('Add Folder', () => {
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.ItemManager();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    }
  });

  beforeEach(async () => {
    await new ItemManagerHelper().DisplayAddNewFolderModal();
  });

  afterEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
  });

  describe('Modal Window - Element Requirements Scenarios', () => {
    it('Test01 Modal window - Folder Name textbox character length', async () => {
      expect(await _modalPage.GetTextboxLength()).toBe(itemManagerResources.ModalTextboxMaxLength);
    });

    it('Test02 Modal window - Cancel button is enabled', async () => {
      await _modalPage.ClickCancelButton();
      expect(_modalPage.IsNewFolderModalDisplayed()).toBe(false);
    });

    it('Test03 Modal window - Add Folder button is disabled', async () => {
      await _modalPage.ClickSubmitButton();
      expect(_modalPage.IsNewFolderModalDisplayed()).toBe(true);
    });
  });

  describe('Add Folder - Folder Name Scenarios', () => {
    it('Test04 Add Folder - single alpha character', async () => {
      let alphaSingle = commonResources.AlphaSingle;
      await _modalHelper.AddNewFolder(alphaSingle);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaSingle);
    });

    it('Test05 Add Folder - single numeric character', async () => {
      let numericSingle = commonResources.NumericSingle;
      await _modalHelper.AddNewFolder(numericSingle);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(numericSingle);
    });

    it('Test06 Add Folder - special characters', async () => {
      let specialCharacters = commonResources.SpecialCharacters;
      await _modalHelper.AddNewFolder(specialCharacters);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(specialCharacters);
    });

    it('Test07 Add Folder - alphanumeric characters - short', async () => {
      let alphaNumericShort = commonResources.AlphaNumericShort;
      await _modalHelper.AddNewFolder(alphaNumericShort);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaNumericShort);
    });

    it('Test08 Add Folder - alphanumeric characters - long', async () => {
      let alphaNumericLong = itemManagerResources.AlphaNumericLong.replace(
        '{param1}',
        commonResources.NumericSingle
      ).replace('{param2}', itemManagerResources.Folder);
      await _modalHelper.AddNewFolder(alphaNumericLong);
      expect(await _itemLibraryPage.GetActiveFolderName()).toBe(alphaNumericLong);
    });
  });
});
