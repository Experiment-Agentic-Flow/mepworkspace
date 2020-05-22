import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ItemManagerValidation } from '../../../common/validation/item-manager/item-manager.validation';
import { HeaderPage } from '../../../page-models/common/header.page';

export var _navigationHelper: NavigationHelper = new NavigationHelper();

describe('Visual Elements: Add New Takeoff List Modal', () => {
  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.ItemManager();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    }
    await new ItemManagerHelper().DisplayAddNewTakeoffListModal();
  });

  it('Test01 Modal window contains all visual elements', async () => {
    expect(await new ItemManagerValidation().IsAddNewTakeoffListModalComplete()).toBe(true);
  });
});
