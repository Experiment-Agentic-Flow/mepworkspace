import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ModalValidation } from '../../../common/validation/item-manager/modal.validation';
import { HeaderPage } from '../../../page-models/common/header.page';
import { browser } from 'protractor/built';

describe('Visual Elements: Add New Item List Modal', () => {
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.ItemManager();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.ItemManager);
    }
    await new ItemManagerHelper().DisplayAddNewItemListModal();
  });

  afterAll(async () => {
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  it('Test01 Modal window contains all visual elements', async () => {
    await new ModalValidation().IsAddNewItemListModalComplete();
  });
});
