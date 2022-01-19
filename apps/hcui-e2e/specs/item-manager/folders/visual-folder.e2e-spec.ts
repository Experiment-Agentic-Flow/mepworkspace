import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { ModalValidation } from '../../../common/validation/item-manager/modal.validation';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

describe('Visual Elements: Add New Folder Modal', () => {
  const _customerHelper = new CustomerHelper();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.ItemManager();
    } else {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await new LeftHandMenuPage().ClickMyContentLink();
    }
    await _itemManagerHelper.DisplayAddNewFolderModal();
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  it('Test01 Modal window contains all visual elements', async () => {
    await new ModalValidation().IsAddNewFolderModalComplete();
    await new ModalPage().ClickCancelButton();
  });
});
