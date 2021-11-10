import { browser, protractor } from 'protractor/built';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import { NewGraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { FavoritesListPage } from '../../../page-models/item-manager/favorites-lists/favorite-list.page';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';

export class FavoritesListsHelper {
  constructor() {
    this.FavoritesListPage = new FavoritesListPage();
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
  }

  FavoritesListPage: FavoritesListPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;

  public async CreateFavoriteList(favoriteListName, region, source, itemToSearch, language?) {
    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);
    await browser.sleep(500);
    await this.FavoritesListPage.ClickFavoritesListsLink();
    await browser.sleep(500);
    await this.FavoritesListPage.ClickCreateListButton();
    await browser.sleep(500);
    await this.FavoritesListPage.EnterNameInFavoritesListNameTextbox(favoriteListName);
    await browser.sleep(500);
    await this.FavoritesListPage.ClickIndustryDropdown();
    await browser.sleep(500);

    switch (region) {
      case CompanySettingsResources.USMech:
      case CompanySettingsResources.CAMech:
      case CompanySettingsResources.UKMech:
      case CompanySettingsResources.CHMech:
        await this.FavoritesListPage.ClickMechanicalIndustry();
        break;
      case CompanySettingsResources.USElec:
      case CompanySettingsResources.CAElec:
      case CompanySettingsResources.UKElec:
      case CompanySettingsResources.CHElec:
        await this.FavoritesListPage.ClickElectricalIndustry();
        break;
      default:
        break;
    }

    await browser.sleep(500);

    switch (region) {
      case CompanySettingsResources.CHMech:
      case CompanySettingsResources.CHElec:
        if (language === 'German') {
          await this.FavoritesListPage.ClickContentLanguageDropdown();
          await this.FavoritesListPage.ClickGermanLanguage();
        } else if (language === 'French') {
          await this.FavoritesListPage.ClickContentLanguageDropdown();
          await this.FavoritesListPage.ClickFrenchLanguage();
        } else {
          break;
        }
        break;
      default:
        break;
    }

    await browser.sleep(500);

    await this.FavoritesListPage.ClickCreateButton();
    await browser.sleep(500);

    let index = await this.FavoritesListPage.ReturnCountOfAllFavoriteListsDisplayed().then(async function (x1) {
      return await x1;
    });

    // since this is zero based need to remove one
    index--;

    await browser.sleep(500);
    await this.FavoritesListPage.DoubleClickDataTestFieldName(index);
    await browser.sleep(500);
    await this.FavoritesListPage.ClickAddItemsButton();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(source);
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.EnterValueInTypeHereToSearchTextbox(itemToSearch);
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickSearchButton();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.WaitForBusySpinnerInSearch2ToDisappear(60000);
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickFirstRecordReturnedFromSearch();
    await browser.sleep(500);
    await this.NewGraphicalTakeoffPage.ClickTakeoffButton();
    await browser.sleep(500);
    await this.FavoritesListPage.ClickXButton();
    await browser.sleep(500);
  }

  public async DeleteFavoritesList() {
    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);
    await browser.sleep(500);
    await this.FavoritesListPage.ClickFavoritesListsLink();
    await browser.sleep(500);
    let countOfFavorites = await this.FavoritesListPage.ReturnCountOfAllFavoriteListsDisplayed().then(async function (
      x1
    ) {
      return x1;
    });
    await browser.sleep(500);
    
    for (let i = 0; i < (await countOfFavorites); i++) {
      await this.FavoritesListPage.ClickDataTestFieldName(i);
      await browser.sleep(500);
      
      if (await this.FavoritesListPage.IsTrashCanIconVisible()) {
        await this.FavoritesListPage.ClickTrashCanIcon();
        await browser.sleep(500);
        await this.FavoritesListPage.ClickDeleteButtonPopup();
        await browser.sleep(500);
        if (i < (await countOfFavorites)) {
          // when you delete a record you need to decrement the counter i so you are on the new next row
          // and also decrement the entire coutOfFavorites so you don't go past the end of the available records
          i--;
          countOfFavorites--;
        } else {
          continue;
        }
      } else {
        continue;
      }
    }
  }
} // end FavoritesListsHelper
