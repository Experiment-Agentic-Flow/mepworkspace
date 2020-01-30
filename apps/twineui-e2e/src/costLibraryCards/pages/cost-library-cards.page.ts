import { element, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

export class CostLibraryCardsPage {
  static timeout = 30000;

  costLibraryCards = element.all(by.id("cost-library-tile-view-card"));
  costLibraryMoreButton = element.all(by.id("cost-library-more-menuButton"));
  costLibrarySnackbar = element(by.css("tr td[class='snacktext']"));
  costLibraryMoreMenu = element.all(by.id("cost-library-more-menuList"));
  costLibraryMoreDelete = element.all(by.css("ul[id='cost-library-more-menuList'] li a[id='bsdropdown-noroute-item-Delete']"));
  costLibraryDeleteConfModal = element(by.id("dialog-costLibraryDeleteConfirmModal"));
  modalDeleteButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));

  public async clickCLMoreButton(): Promise<void> {
    await this.costLibraryMoreButton.last().click();
    await browserWaitUntilVisibilityOf(this.costLibraryMoreMenu.last(), CostLibraryCardsPage.timeout);
  };

  public async clickCLMoreDeleteOption(): Promise<void> {
    await this.costLibraryMoreDelete.first().click();
    await browserWaitUntilVisibilityOf(this.costLibraryDeleteConfModal, CostLibraryCardsPage.timeout);
  };

  public async clickModalDeleteButton(): Promise<void> {
    await this.modalDeleteButton.click();
    await browserWaitUntilVisibilityOf(this.costLibrarySnackbar, CostLibraryCardsPage.timeout);
  };

  

}