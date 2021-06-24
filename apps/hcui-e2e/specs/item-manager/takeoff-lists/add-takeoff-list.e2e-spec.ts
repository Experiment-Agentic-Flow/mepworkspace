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

xdescribe('Add Takeoff List', () => {
  // const _takeoffListsPage = new TakeoffListsPage();
  // const _modalPage = new ModalPage();
  // const _modalHelper = new ModalHelper();
  // const _navigationHelper = new NavigationHelper();

  // beforeAll(async () => {
  //   if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
  //     await _navigationHelper.ItemManager();
  //   } else {
  //     await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
  //   }
  // });

  // beforeEach(async () => {
  //   await new ItemManagerHelper().DisplayAddNewTakeoffListModal();
  // });

  // afterEach(async () => {
  //   await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
  // });

  // describe('Modal Window - Element Requirements Scenarios', () => {
  //   it('Takeoff List Name textbox character length', async () => {
  //     expect(await _modalPage.GetTextboxLength()).toBe(ItemManagerResources.ModalTextboxMaxLength);
  //   });

  //   it('Cancel button is enabled', async () => {
  //     expect(await _modalPage.IsCancelButtonEnabled()).toBe(true);
  //   });

  //   it('Add Takeoff List button is disabled', async () => {
  //     expect(await _modalPage.IsSubmitButtonEnabled()).toBe(false);
  //   });
  // });

  // describe('Add Takeoff List - Takeoff List Name Scenarios', () => {
  //   it('Single alpha', async () => {
  //     const alphaSingle = CommonResources.AlphaSingle;
  //     await _modalHelper.AddNewTakeoffList(alphaSingle);
  //     expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(alphaSingle);
  //   });

  //   it('Single numeric', async () => {
  //     const numericSingle = CommonResources.NumericSingle;
  //     await _modalHelper.AddNewTakeoffList(numericSingle);
  //     expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(numericSingle);
  //   });

  //   it('Special characters', async () => {
  //     const specialCharacters = CommonResources.SpecialCharacters;
  //     await _modalHelper.AddNewTakeoffList(specialCharacters);
  //     expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(specialCharacters);
  //   });

  //   it('Alphanumeric short', async () => {
  //     const alphaNumericShort = CommonResources.AlphaNumericShort;
  //     await _modalHelper.AddNewTakeoffList(alphaNumericShort);
  //     expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(alphaNumericShort);
  //   });

  //   it('Alphanumeric long', async () => {
  //     const alphaNumericLong = ItemManagerResources.AlphaNumericLong.replace(
  //       '{param1}',
  //       CommonResources.NumericSingle
  //     ).replace('{param2}', ItemManagerResources.TakeoffList);
  //     await _modalHelper.AddNewTakeoffList(alphaNumericLong);
  //     expect(await _takeoffListsPage.GetActiveTakeoffListName()).toBe(alphaNumericLong);
  //   });
  // });

  // describe('Add Takeoff List - Duplicate Takeoff List Name Scenarios', () => {
  //   it('Test09 Add Takeoff List - duplicate name - error displayed', async () => {
  //     await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A1');
  //     await new ModalValidation().IsDuplicateNameErrorPresent(true);
  //   });

  //   it('Test10 Add Takeoff List - duplicate name - dismiss error with alpha character', async () => {
  //     await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A2');
  //     await _modalPage.AppendNameInTextbox(CommonResources.AlphaSingle);
  //     await new ModalValidation().IsDuplicateNameErrorPresent(false);
  //   });

  //   it('Test11 Add Takeoff List - duplicate name - persist error with leading spaces', async () => {
  //     await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A3');
  //     await _modalPage.PrependNameInTextbox(CommonResources.LeadingTrailingSpaces);
  //     await new ModalValidation().IsDuplicateNameErrorPresent(true);
  //   });

  //   it('Test12 Add Takeoff List - duplicate name - persist error with trailing spaces', async () => {
  //     await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A4');
  //     await _modalPage.AppendNameInTextbox(CommonResources.LeadingTrailingSpaces);
  //     await new ModalValidation().IsDuplicateNameErrorPresent(true);
  //   });

  //   it('Test13 Add Takeoff List - duplicate name - persist error with lower case', async () => {
  //     const takeoffListName = 'A5';
  //     await _modalHelper.DisplayAddNewTakeoffListDuplicateError(takeoffListName);
  //     await _modalPage.EnterValueInTextbox(takeoffListName.toLowerCase(), true);
  //     await new ModalValidation().IsDuplicateNameErrorPresent(true);
  //   });
  // });
});
