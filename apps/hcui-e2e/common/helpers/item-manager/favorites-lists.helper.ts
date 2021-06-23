import { browser } from 'protractor/built';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { NewGraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { FavoritesListPage } from '../../../page-models/item-manager/favorites-lists/favorite-list.page';

export class FavoritesListsHelper {
  constructor() {
    this.FavoritesListPage = new FavoritesListPage();
    this.ItemManagerHelper = new ItemManagerHelper();
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }

  FavoritesListPage: FavoritesListPage;
  ItemManagerHelper: ItemManagerHelper;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async CreateFavoriteList(favoriteListName, region, source, itemToSearch) {
    await this.ItemManagerHelper.NavigateToMyContent();
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickFavoritesListsLink();
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickCreateListButton();
    await browser.sleep(3000);
    await this.FavoritesListPage.EnterNameInFavoritesListNameTextbox(favoriteListName);
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickIndustryDropdown();
    await browser.sleep(3000);
    switch (region) {
      case CompanySettingsResources.USMech:
      case CompanySettingsResources.CAMech:
      case CompanySettingsResources.UKMech:
      case CompanySettingsResources.CHMech:
        await this.FavoritesListPage.ClickMechanicalIndustry();
        await browser.sleep(3000);
        break;
      case CompanySettingsResources.USElec:
      case CompanySettingsResources.CAElec:
      case CompanySettingsResources.UKElec:
      case CompanySettingsResources.CHElec:
        await this.FavoritesListPage.ClickElectricalIndustry();
        await browser.sleep(3000);
        break;
      default:
        break;
    }
    await this.FavoritesListPage.ClickCreateButton();
    await browser.sleep(3000);
    await this.FavoritesListPage.DoubleClickDataTestFieldName();
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickAddItemsButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(itemToSearch);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearch2ToDisappear(90000);
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(3000);
    await this.FavoritesListPage.ClickXButton();
    await browser.sleep(3000);
  }

  public async DeleteFavoritesList() {
    await this.NavigationHelper.DirectlyTo(PagesResources.FavoritesList);
    await browser.sleep(3000);
    let countOfFolders = await this.FavoritesListPage.ReturnCountOfAllFavoriteListsDisplayed().then(function (x1) {
      return x1;
    });
    await browser.sleep(3000);

    for (let i = 0; i < (await countOfFolders); i++) {
      await this.FavoritesListPage.ClickDataTestFieldName();
      await browser.sleep(3000);
      await this.FavoritesListPage.ClickTrashCanIcon();
      await browser.sleep(3000);
      await this.FavoritesListPage.ClickDeleteButtonPopup();
      await browser.sleep(3000);
    }
  }
} // end FavoritesListsHelper
