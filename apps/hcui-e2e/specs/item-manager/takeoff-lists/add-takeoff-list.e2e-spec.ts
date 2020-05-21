import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as CommonResources from '../../../common/resources/common.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ModalValidation } from '../../../common/validation/item-manager/modal.validation';
import { HeaderPage } from '../../../page-models/common/header.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';
import { TakeoffListsPage } from '../../../page-models/item-manager/takeoff-lists/takeoff-lists.page';

export var _navigationHelper: NavigationHelper = new NavigationHelper();
export var _takeoffListsPage: TakeoffListsPage = new TakeoffListsPage();
export var _modalPage: ModalPage = new ModalPage();
export var _modalHelper: ModalHelper = new ModalHelper();

describe('Add Takeoff List', () => {
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.ItemManager();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    }
  });

  beforeEach(async () => {
    await new ItemManagerHelper().DisplayAddNewTakeoffListModal();
  });

  afterEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
  });

  describe('Modal Window - Element Requirements Scenarios', () => {
    it('Test01 Modal window - Takeoff List Name textbox character length', async () => {
      expect(await _modalPage.GetTextboxLength()).toBe(ItemManagerResources.ModalTextboxMaxLength);
    });

    it('Test02 Modal window - Cancel button closes modal', async () => {
      await _modalPage.ClickCancelButton();
      expect(_modalPage.IsNewTakeoffListModalDisplayed()).toBe(false);
    });

    it('Test03 Modal window - Add Takeoff List button is disabled', async () => {
      await _modalPage.ClickSubmitButton();
      expect(_modalPage.IsNewTakeoffListModalDisplayed()).toBe(true);
    });
  });

  describe('Add Takeoff List - Takeoff List Name Scenarios', () => {
    it('Test04 Add Takeoff List - single alpha character', async () => {
      let alphaSingle = CommonResources.AlphaSingle;
      await _modalHelper.AddNewTakeoffList(alphaSingle);
      expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(alphaSingle);
    });

    it('Test05 Add Takeoff List - single numeric character', async () => {
      let numericSingle = CommonResources.NumericSingle;
      await _modalHelper.AddNewTakeoffList(numericSingle);
      expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(numericSingle);
    });

    it('Test06 Add Takeoff List - special characters', async () => {
      let specialCharacters = CommonResources.SpecialCharacters;
      await _modalHelper.AddNewTakeoffList(specialCharacters);
      expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(specialCharacters);
    });

    it('Test07 Add Takeoff List - alphanumeric characters - short', async () => {
      let alphaNumericShort = CommonResources.AlphaNumericShort;
      await _modalHelper.AddNewTakeoffList(alphaNumericShort);
      expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(alphaNumericShort);
    });

    it('Test08 Add Takeoff List - alphanumeric characters - long', async () => {
      let alphaNumericLong = ItemManagerResources.AlphaNumericLong.replace(
        '{param1}',
        CommonResources.NumericSingle
      ).replace('{param2}', ItemManagerResources.TakeoffList);
      await _modalHelper.AddNewTakeoffList(alphaNumericLong);
      expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(alphaNumericLong);
    });
  });

  describe('Add Takeoff List - Duplicate Takeoff List Name Scenarios', () => {
    it('Test09 Add Takeoff List - duplicate name - error displayed', async () => {
      await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A1');
      expect(await new ModalValidation().IsDuplicateNameErrorPresent(true)).toBe(true);
    });

    it('Test10 Add Takeoff List - duplicate name - dismiss error with alpha character', async () => {
      await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A2');
      await _modalPage.AppendNameInTextbox(CommonResources.AlphaSingle);
      expect(await new ModalValidation().IsDuplicateNameErrorPresent(false)).toBe(true);

      expect(await _modalPage.IsSubmitButtonEnabled()).toBe(true);
    });

    it('Test11 Add Takeoff List - duplicate name - persist error with leading spaces', async () => {
      await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A3');
      await _modalPage.PrependNameInTextbox(CommonResources.LeadingTrailingSpaces);
      expect(await new ModalValidation().IsDuplicateNameErrorPresent(true)).toBe(true);
    });

    it('Test12 Add Takeoff List - duplicate name - persist error with trailing spaces', async () => {
      await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A4');
      await _modalPage.AppendNameInTextbox(CommonResources.LeadingTrailingSpaces);
      expect(await new ModalValidation().IsDuplicateNameErrorPresent(true)).toBe(true);
    });

    it('Test13 Add Takeoff List - duplicate name - persist error with lower case', async () => {
      let takeoffListName = 'A5';
      await _modalHelper.DisplayAddNewTakeoffListDuplicateError(takeoffListName);
      await _modalPage.EnterValueInTextbox(takeoffListName.toLowerCase(), true);
      expect(await new ModalValidation().IsDuplicateNameErrorPresent(true)).toBe(true);
    });
  });
});
