import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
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

  // it('Test01 Modal window - Takeoff List Name textbox character length', async () => {
  //   expect(await _itemManagerPage.getModalTextboxLength()).toBe(itemManagerResources.ModalTextboxMaxLength);
  // });

  // it('Test02 Modal window - Cancel button closes modal', async () => {
  //   await _itemManagerPage.clickModalCancelButton();
  //   expect(_itemManagerPage.isNewTakeoffListModalDisplayed()).toBe(false);
  // });

  // it('Test03 Modal window - Add Takeoff List button is disabled', async () => {
  //   await _itemManagerPage.clickModalSubmitButton();
  //   expect(_itemManagerPage.isNewTakeoffListModalDisplayed()).toBe(true);
  // });

  // it('Test04 Add Takeoff List - single alpha character', async () => {
  //   let alphaSingle = commonResources.AlphaSingle;
  //   await _itemManagerHelper.addNewTakeoffList(alphaSingle);
  //   expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaSingle);
  // });

  // it('Test05 Add Takeoff List - single numeric character', async () => {
  //   let numericSingle = commonResources.NumericSingle;
  //   await _itemManagerHelper.addNewTakeoffList(numericSingle);
  //   expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(numericSingle);
  // });

  // it('Test06 Add Takeoff List - special characters', async () => {
  //   let specialCharacters = commonResources.SpecialCharacters;
  //   await _itemManagerHelper.addNewTakeoffList(specialCharacters);
  //   expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(specialCharacters);
  // });

  // it('Test07 Add Takeoff List - alphanumeric characters - short', async () => {
  //   let alphaNumericShort = commonResources.AlphaNumericShort;
  //   await _itemManagerHelper.addNewTakeoffList(alphaNumericShort);
  //   expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericShort);
  // });

  // it('Test08 Add Takeoff List - alphanumeric characters - long', async () => {
  //   let alphaNumericLong = itemManagerResources.AlphaNumericLong.replace(
  //     '{param1}',
  //     commonResources.NumericSingle
  //   ).replace('{param2}', itemManagerResources.TakeoffList);
  //   await _itemManagerHelper.addNewTakeoffList(alphaNumericLong);
  //   expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericLong);
  // });

  it('Test09 Add Takeoff List - duplicate name - error displayed', async () => {
    await _modalHelper.DisplayAddNewTakeoffListDuplicateError('A1');
    expect(await _modalPage.IsDuplicateNameErrorDisplayed()).toBe(true);
    // expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericShort);
  });

  // it('Test10 Add Takeoff List - duplicate name - dismiss error with alpha character', async () => {
  //   await _itemManagerHelper.displayAddNewTakeoffListDuplicateError('A2');
  //   await _itemManagerPage.appendNameInTextbox(commonResources.AlphaSingle);
  //   // expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericShort);
  // });

  // it('Test11 Add Takeoff List - duplicate name - dismiss error with leading spaces', async () => {
  //   await _itemManagerHelper.displayAddNewTakeoffListDuplicateError('A3');
  //   await _itemManagerPage.prependNameInTextbox(commonResources.LeadingTrailingSpaces);
  //   // expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericShort);
  // });

  // it('Test12 Add Takeoff List - duplicate name - dismiss error with trailing spaces', async () => {
  //   await _itemManagerHelper.displayAddNewTakeoffListDuplicateError('A4');
  //   await _itemManagerPage.appendNameInTextbox(commonResources.LeadingTrailingSpaces);
  //   // expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericShort);
  // });

  // it('Test13 Add Takeoff List - duplicate name - dismiss error with lower case', async () => {
  //   let takeoffListName = 'A5';
  //   await _itemManagerHelper.displayAddNewTakeoffListDuplicateError(takeoffListName);
  //   await _itemManagerPage.enterNameInTextbox(takeoffListName.toLowerCase());
  //   // expect(await _itemManagerPage.getActiveTakeoffListName()).toBe(alphaNumericShort);
  // });
});
