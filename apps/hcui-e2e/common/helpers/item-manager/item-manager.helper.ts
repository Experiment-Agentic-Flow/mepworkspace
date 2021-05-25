import { browser } from 'protractor/built';
import { Estimate } from '../../../common/data-setup/estimates/estimate';
import { AnnotationHelper } from '../../../common/helpers/common/annotations.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { DrawingsHelper } from '../../../common/helpers/estimates/estimate-setup/drawings.helper';
import { GraphicalTakeoffHelper } from '../../../common/helpers/estimates/takeoff/graphical-takeoff/graphical-takeoff.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CoordinatesResources from '../../../common/resources/estimates/estimate-setup/drawings/coordinates.resources.json';
import * as DrawingsResources from '../../../common/resources/estimates/estimate-setup/drawings/drawings.resources.json';
import * as CustomItemListsResources from '../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PotableWaterColdResources from '../../../common/resources/estimates/estimate-setup/systems/potable-water-cold.resources.json';
import * as SystemsResources from '../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { SystemsPage } from '../../../page-models/estimates/estimate-setup/systems/systems.page';
import { GraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/graphical-takeoff.page';
import { SearchPage } from '../../../page-models/estimates/takeoff/search.page';
import { TicksheetPage } from '../../../page-models/estimates/takeoff/ticksheet.page';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';
import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { EstimatesHelper } from '../estimates/estimates.helper';
import { ModalPage } from '../../../page-models/item-manager/modal.page';
import { NewGraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';

export class ItemManagerHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.CustomItemPage = new CustomItemPage();
    this.DrawingsHelper = new DrawingsHelper();
    this.EstimatesHelper = new EstimatesHelper();
    this.GraphicalTakeoffHelper = new GraphicalTakeoffHelper();
    this.GraphicalTakeoffPage = new GraphicalTakeoffPage();
    this.HeaderPage = new HeaderPage();
    this.ItemManagerPage = new ItemManagerPage();
    this.ModalHelper = new ModalHelper();
    this.ModalPage = new ModalPage();
    this.NavigationHelper = new NavigationHelper();
    this.NewGraphicalTakeoffPage = new NewGraphicalTakeoffPage();
    this.SearchPage = new SearchPage();
    this.SystemsPage = new SystemsPage();
    this.TicksheetPage = new TicksheetPage();
  }

  AnnotationHelper: AnnotationHelper;
  CustomItemPage: CustomItemPage;
  DrawingsHelper: DrawingsHelper;
  EstimatesHelper: EstimatesHelper;
  GraphicalTakeoffHelper: GraphicalTakeoffHelper;
  GraphicalTakeoffPage: GraphicalTakeoffPage;
  HeaderPage: HeaderPage;
  ItemManagerPage: ItemManagerPage;
  ModalHelper: ModalHelper;
  ModalPage: ModalPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SearchPage: SearchPage;
  SystemsPage: SystemsPage;
  TicksheetPage: TicksheetPage;

  public async AddCustomItemInFolderAndCustomItemAtRoot(company) {
    await this.NavigateToMyContent();
    await browser.sleep(3000);
    await this.DisplayAddNewFolderModal();
    await browser.sleep(3000);
    await this.ModalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
    await browser.sleep(3000);
    await this.ItemManagerPage.DoubleClickFirstFolderDisplayed();
    await browser.sleep(8000);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(3000);
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
    await browser.sleep(2000);
    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1,
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      null,
      CustomItemListsResources.CustomItemCatalogNumberInitial
    );

    await browser.sleep(3000);

    await this.CustomItemPage.ClickItemLibraryBreadcrumb();
    await browser.sleep(3000);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(3000);
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
    await browser.sleep(3000);
    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription2,
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial2,
      CustomItemListsResources.CustomItemType2,
      CustomItemListsResources.CustomManufacturer2,
      CustomItemListsResources.LengthBased,
      null,
      CustomItemListsResources.CustomItemCatalogNumberInitial
    );
    await browser.sleep(3000);
  }

  public async Cleanup() {
    await this.DeleteAllFoldersDisplayed();
    await browser.sleep(3000);
    await this.DeleteAllItemListsDisplayed();
    await browser.sleep(3000);
    await this.EstimatesHelper.DeleteAllEstimates();
    await browser.sleep(3000);
  }

  public async CreateAnyEstimate(company, _estimate, graphical?) {
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    const estimate = new Estimate(_estimate);
    await browser.sleep(3000);
    switch (company) {
      case CompanySettingsResources.SwitzerlandCompanyMechanical:
      case CompanySettingsResources.SwitzerlandCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        await this.EstimatesHelper.CreateFirstEstimate(estimate, company);
        break;
      default:
        await this.EstimatesHelper.CreateFirstEstimate(estimate);
        break;
    }

    if (graphical === CustomItemListsResources.Graphical) {
      await this.DrawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
    }

    switch (company) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.SystemsPage.ClickNextSystemsButton();
        await browser.sleep(5000);
        await this.SystemsPage.ClickAddNewSystemButton();
        await browser.sleep(5000);
        await this.SystemsPage.ClickSpecificSystem(SystemsResources.SanitaryVent);
        await browser.sleep(5000);
        await this.SystemsPage.ClickCreateNewSystemButton();
        await browser.sleep(5000);
        await this.SystemsPage.ClickAddThisSystemButton();
        await browser.sleep(5000);
        break;
      default:
        break;
    }

    await this.SystemsPage.ClickNextBeginTakeoffButton();
    await browser.sleep(5000);
    if (graphical === CustomItemListsResources.Graphical) {
      switch (company) {
        case CompanySettingsResources.UnitedStatesCompanyMechanical:
        case CompanySettingsResources.CanadaCompanyMechanical:
          await this.GraphicalTakeoffHelper.SelectScaleAndClickStartTakeoff(PotableWaterColdResources.Scale);
          break;
        case CompanySettingsResources.UnitedKingdomCompanyMechanical:
        case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        case CompanySettingsResources.SwitzerlandCompanyMechanical:
        case CompanySettingsResources.SwitzerlandCompanyElectrical:
          await browser.sleep(3000);
          await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(PotableWaterColdResources.MetricScale);
          break;
        case CompanySettingsResources.UnitedStatesCompanyElectrical:
        case CompanySettingsResources.CanadaCompanyElectrical:
          await browser.sleep(3000);
          await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(PotableWaterColdResources.Scale);
        default:
          break;
      }
      await browser.sleep(3000);
    } else {
      switch (company) {
        case CompanySettingsResources.UnitedStatesCompanyMechanical:
        case CompanySettingsResources.CanadaCompanyMechanical:
          await this.TicksheetPage.ClickStartTakeoffButton();
          await browser.sleep(3000);
          break;
        default:
          break;
      }
    }

    switch (company) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.TicksheetPage.SelectCopperTakeoffList();
        await browser.sleep(5000);
        break;
      default:
        break;
    }
  }

  public async CreateCustomItem(
    Region,
    ItemDescription,
    Price,
    Labor,
    PriceLaborUnit,
    SizeOne,
    SizeTwo,
    SizeThree,
    Material,
    ItemType,
    Manufacturer,
    QuantityIs,
    ItemListName?,
    CatalogNumber?
  ) {
    await browser.sleep(3000);

    ItemListName == null
      ? await this.ItemManagerPage.DoubleClickFirstItemListDisplayed()
      : await this.ItemManagerPage.DoubleClickSpecificItemListDisplayed(ItemListName);

    await browser.sleep(8000);
    await this.CustomItemPage.ClickCreateItemButton();
    await browser.sleep(3000);

    await this.EnterDataInCreateEditCustomItem(
      Region,
      ItemDescription,
      Price,
      Labor,
      PriceLaborUnit,
      SizeOne,
      SizeTwo,
      SizeThree,
      Material,
      ItemType,
      Manufacturer,
      QuantityIs,
      ItemListName,
      CatalogNumber
    );

    await this.CustomItemPage.ClickCreateButtonOnSlidout();
    await browser.sleep(3000);
    await this.CustomItemPage.ClickCreateItemButton();
    await browser.sleep(3000);
  }

  public async CreateFolder(folderName) {
    await this.DisplayAddNewFolderModal();
    await browser.sleep(3000);
    await this.ModalHelper.AddNewFolder(folderName);
    await browser.sleep(3000);
  }

  public async CreateItemList(listName) {
    await this.DisplayAddNewItemListModal();
    await browser.sleep(3000);
    await this.ModalHelper.AddNewItemList(listName);
    await browser.sleep(3000);
  }

  public async DeleteFirstFolderDisplayed() {
    await this.ItemManagerPage.ClickFirstFolderDisplayed();
    await this.ItemManagerPage.ClickDeleteButton();
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(3000);
  }

  public async DeleteAllFoldersDisplayed() {
    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);
    await browser.sleep(3000);
    let countOfFolders = await this.ItemManagerPage.ReturnCountOfAllFoldersDisplayed().then(function (x1) {
      return x1;
    });
    await browser.sleep(3000);

    for (let i = 0; i < (await countOfFolders); i++) {
      await this.ItemManagerPage.ClickFirstFolderDisplayed();
      await browser.sleep(3000);
      await this.ItemManagerPage.ClickDeleteButton();
      await browser.sleep(3000);
      await this.ItemManagerPage.ClickDeleteButtonPopup();
      await browser.sleep(3000);
    }
  }

  public async DeleteFirstItemListDisplayed() {
    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickFirstItemListDisplayed();
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickDeleteButton();
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(3000);
  }

  public async DeleteItemListDisplayed(itemListName) {
    await browser.sleep(1000);
    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);
    await browser.sleep(1000);
    await this.ItemManagerPage.SelectItemListDisplayed(itemListName);
    await browser.sleep(1000);
    await this.ItemManagerPage.ClickDeleteButton();
    await browser.sleep(1000);
    await this.ItemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(1000);
  }

  public async DeleteAllItemListsDisplayed() {
    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);
    await browser.sleep(3000);
    let countOfItemLists = await this.ItemManagerPage.ReturnCountOfAllItemListDisplayed().then(function (x) {
      return x;
    });
    await browser.sleep(3000);
    for (let i = 0; i < (await countOfItemLists); i++) {
      await this.ItemManagerPage.ClickFirstItemListDisplayed();
      await browser.sleep(3000);
      await this.ItemManagerPage.ClickDeleteButton();
      await browser.sleep(3000);
      await this.ItemManagerPage.ClickDeleteButtonPopup();
      await browser.sleep(3000);
    }
    await browser.sleep(3000);
  }

  public async DisplayAddNewFolderModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickAddNewFolderButton();
  }

  public async DisplayAddNewItemListModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await this.ItemManagerPage.ClickAddNewItemListButton();
  }

  public async DisplayAddNewTakeoffListModal() {
    await this.ItemManagerPage.ClickAddNewTakeoffListButton();
    await this.ItemManagerPage.ClickAddNewButtonOldId();
  }

  public async DrilldownEmptyItemsSearchFullscreenlTakeoff(company, _estimate) {
    await this.DrilldownEmptyItemsSearchGraphicalTakeoff(company, _estimate);
  }

  public async DrilldownEmptyItemsSearchGraphicalTakeoff(company, _estimate, graphical?) {
    graphical == null
      ? await this.CreateAnyEstimate(company, _estimate)
      : await this.CreateAnyEstimate(company, _estimate, graphical);

    switch (company) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.OpenContentSearch();
        break;
      default:
        await this.OpenNewContentSearch();
        break;
    }
  }

  public async DrilldownSearchFullscreenTakeoff(company, _estimate) {
    await this.DrilldownSearchGraphicalTakeoff(company, _estimate);
  }

  public async DrilldownSearchGraphicalTakeoff(company, _estimate, graphical?) {
    // step 1
    await this.NavigateToMyContent();
    await this.CreateFolder('Folder1');
    await this.CreateFolder('Folder5');
    await this.CreateFolder('Folder2');
    await this.CreateFolder('Folder4');
    await this.CreateFolder('Folder3');

    await this.CreateItemList('List4');
    await this.CreateItemList('List1');
    await this.CreateItemList('List3');
    await this.CreateItemList('List2');

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'List4',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'List4'
    );
    await browser.sleep(3000);

    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'List1',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'List1'
    );
    await browser.sleep(3000);

    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'List3',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'List3'
    );
    await browser.sleep(3000);

    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'List2',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'List2'
    );
    await browser.sleep(3000);

    await this.NavigationHelper.DirectlyTo(PagesResources.ItemManager);

    // Step 2
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(3000);

    await this.CreateFolder('F5L1Folder3');
    await this.CreateFolder('F5L1Folder1');
    await this.CreateFolder('F5L1Folder2');

    await this.CreateItemList('F5L1List3');
    await this.CreateItemList('F5L1List1');
    await this.CreateItemList('F5L1List4');
    await this.CreateItemList('F5L1List2');

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5L1List3',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5L1List3'
    );
    await browser.sleep(3000);

    await this.ItemManagerPage.ClickAnyInactiveBreadcrumb('Folder5');
    await browser.sleep(3000);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5L1List1',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5L1List1'
    );
    await browser.sleep(3000);

    await this.ItemManagerPage.ClickAnyInactiveBreadcrumb('Folder5');
    await browser.sleep(3000);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5L1List4',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5L1List4'
    );
    await browser.sleep(3000);

    await this.ItemManagerPage.ClickAnyInactiveBreadcrumb('Folder5');
    await browser.sleep(3000);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5L1List2',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5L1List2'
    );
    await browser.sleep(3000);

    // Step 3
    await this.ItemManagerPage.ClickAnyInactiveBreadcrumb('Folder5');
    await browser.sleep(3000);

    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('F5L1Folder1');
    await browser.sleep(3000);

    await this.CreateFolder('F5F1L2Folder3');
    await this.CreateFolder('F5F1L2Folder2');
    await this.CreateFolder('F5F1L2Folder1');

    await this.CreateItemList('F5F1L2List3');
    await this.CreateItemList('F5F1L2List1');
    await this.CreateItemList('F5F1L2List2');

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5F1L2List3',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5F1L2List3'
    );
    await browser.sleep(3000);

    await this.ItemManagerPage.ClickAnyInactiveBreadcrumb('F5L1Folder1');
    await browser.sleep(3000);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5F1L2List1',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5F1L2List1'
    );
    await browser.sleep(3000);

    await this.ItemManagerPage.ClickAnyInactiveBreadcrumb('F5L1Folder1');
    await browser.sleep(3000);

    await this.CreateCustomItem(
      company,
      CustomItemListsResources.CustomItemDescription1 + 'F5F1L2List2',
      CustomItemListsResources.Price,
      CustomItemListsResources.Labor,
      CustomItemListsResources.PriceLaborUnit,
      CustomItemListsResources.SizeOne,
      CustomItemListsResources.SizeTwo,
      CustomItemListsResources.SizeThree,
      CustomItemListsResources.CustomMaterial1,
      CustomItemListsResources.CustomItemType1,
      CustomItemListsResources.CustomManufacturer1,
      CustomItemListsResources.LengthBased,
      'F5F1L2List2'
    );
    await browser.sleep(3000);

    graphical == null
      ? await this.CreateAnyEstimate(company, _estimate)
      : await this.CreateAnyEstimate(company, _estimate, graphical);

    switch (company) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.OpenContentSearch();
        break;
      default:
        await this.OpenNewContentSearch();
        break;
    }

    // Drilldown stuff
    await this.SearchPage.ClickAllItemLibraryToggleArrowChevronsByName('Folder5');
    await browser.sleep(5000);

    await this.SearchPage.ClickAllItemLibraryCategoryChildSubFoldersByName('F5L1Folder1');
    await browser.sleep(5000);

    await this.SearchPage.ClickAllItemLibraryCategoryChildSubFoldersByName('F5F1L2List3');
    await browser.sleep(5000);
  }

  public async CreateDuplicateFolder(name) {
    await this.NavigateToMyContent();
    await browser.sleep(3000);
    await this.CreateFolder(name);
    await browser.sleep(3000);
    await this.DisplayAddNewFolderModal();
    await browser.sleep(3000);
    await this.ModalPage.EnterValueInTextbox(name);
  }

  public async CreateDuplicateItemList(name) {
    await this.NavigateToMyContent();
    await browser.sleep(3000);
    await this.CreateItemList(name);
    await browser.sleep(3000);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(3000);
    await this.ModalPage.EnterValueInTextbox(name);
  }

  public async EditItem(region, initialData, editedData) {
    await this.HeaderPage.ClickUserSettings();
    await this.HeaderPage.ClickItemManagerLink();
    await browser.sleep(3000);
    await this.DisplayAddNewItemListModal();
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
    // add initial data
    await this.CreateCustomItem(
      region,
      initialData[0],
      initialData[2],
      initialData[3],
      initialData[4],
      initialData[5],
      initialData[6],
      initialData[7],
      initialData[8],
      initialData[9],
      initialData[10],
      initialData[11],
      null,
      initialData[1]
    );

    await browser.sleep(5000);
    await this.CustomItemPage.ClickSelectRow(0);
    await browser.sleep(3000);
    await this.CustomItemPage.ClickEditPencil();
    await browser.sleep(3000);

    // edit the item with updated data
    await this.EnterDataInCreateEditCustomItem(
      region,
      editedData[0],
      editedData[2],
      editedData[3],
      editedData[4],
      editedData[5],
      editedData[6],
      editedData[7],
      editedData[8],
      editedData[9],
      editedData[10],
      editedData[11],
      null,
      editedData[1]
    );
    await browser.sleep(2000);
    await this.CustomItemPage.ClickSaveButton();
    await browser.sleep(2000);
  }

  public async EnterDataInCreateEditCustomItem(
    Region,
    ItemDescription,
    Price,
    Labor,
    PriceLaborUnit,
    SizeOne,
    SizeTwo,
    SizeThree,
    Material,
    ItemType,
    Manufacturer,
    QuantityIs,
    ItemListName?,
    CatalogNumber?
  ) {
    await this.CustomItemPage.EnterValueInItemDescriptionTextbox(ItemDescription);
    await browser.sleep(3000);
    if (CatalogNumber != null) {
      await this.CustomItemPage.EnterValueInCatalogNumber(CatalogNumber);
    }
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInPriceTextbox(Price);
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInLaborTextbox(Labor);
    await browser.sleep(3000);
    await this.CustomItemPage.EnterValueInPriceLaborUnitTextbox(PriceLaborUnit);
    await browser.sleep(3000);

    switch (Region) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.UnitedStatesCompanyElectrical:
      case CompanySettingsResources.CanadaCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        await this.CustomItemPage.EnterValueInSizeOneTextbox(SizeOne);
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInSizeTwoTextbox(SizeTwo);
        await browser.sleep(3000);
        await this.CustomItemPage.EnterValueInSizeThreeTextbox(SizeThree);        
        break;
      default:
        break;
    }
    await browser.sleep(3000);

    switch (Region) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.CustomItemPage.EnterValueInMaterialTextbox(Material);
        break;
      default:
        break;
    }
    await browser.sleep(3000);

    switch (Region) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.UnitedStatesCompanyElectrical:
      case CompanySettingsResources.CanadaCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        await this.CustomItemPage.EnterValueInItemTypeTextbox(ItemType);
        break;
      default:
        break;
    }
    await browser.sleep(3000);

    await this.CustomItemPage.EnterValueInManufacturerTextbox(Manufacturer);
    await browser.sleep(3000);
    await this.CustomItemPage.ClickQuantityIsSelectorDropdown();
    await browser.sleep(3000);

    if (QuantityIs === CustomItemListsResources.LengthBased) {
      await this.CustomItemPage.SelectLengthBased();
    } else {
      await this.CustomItemPage.SelectCountBased();
    }
    await browser.sleep(3000);
  }

  public async FullScreenTakeoffWithCustomItems(company, _estimate, graphical?) {
    await this.AddCustomItemInFolderAndCustomItemAtRoot(company);
    await this.NavigationHelper.DirectlyTo(PagesResources.Estimates);
    const estimate = new Estimate(_estimate);
    await browser.sleep(3000);
    switch (company) {
      case CompanySettingsResources.SwitzerlandCompanyMechanical:
      case CompanySettingsResources.SwitzerlandCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        await this.EstimatesHelper.CreateFirstEstimate(estimate, company);
        break;
      default:
        await this.EstimatesHelper.CreateFirstEstimate(estimate);
        break;
    }

    if (graphical === CustomItemListsResources.Graphical) {
      await this.DrawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
    }

    switch (company) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.SystemsPage.ClickNextSystemsButton();
        await browser.sleep(5000);
        await this.SystemsPage.ClickAddNewSystemButton();
        await browser.sleep(5000);
        await this.SystemsPage.ClickSpecificSystem(SystemsResources.SanitaryVent);
        await browser.sleep(5000);
        await this.SystemsPage.ClickCreateNewSystemButton();
        await browser.sleep(5000);
        await this.SystemsPage.ClickAddThisSystemButton();
        await browser.sleep(5000);
        break;
      default:
        break;
    }

    await this.SystemsPage.ClickNextBeginTakeoffButton();
    await browser.sleep(5000);
    if (graphical === CustomItemListsResources.Graphical) {
      switch (company) {
        case CompanySettingsResources.UnitedStatesCompanyMechanical:
        case CompanySettingsResources.UnitedStatesCompanyElectrical:
        case CompanySettingsResources.CanadaCompanyMechanical:
        case CompanySettingsResources.CanadaCompanyElectrical:
          await this.GraphicalTakeoffHelper.SelectScaleAndClickStartTakeoff(PotableWaterColdResources.Scale);
          break;
        case CompanySettingsResources.UnitedKingdomCompanyMechanical:
        case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        case CompanySettingsResources.SwitzerlandCompanyMechanical:
        case CompanySettingsResources.SwitzerlandCompanyElectrical:
          await this.GraphicalTakeoffHelper.SelectScaleAndClickStartTakeoff(PotableWaterColdResources.MetricScale);
          break;
        default:
          break;
      }
      await browser.sleep(3000);
    } else {
      await this.TicksheetPage.ClickStartTakeoffButton();
      await browser.sleep(5000);
    }

    switch (company) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.TicksheetPage.SelectCopperTakeoffList();
        await browser.sleep(5000);
        break;
      default:
        break;
    }

    await this.TicksheetPage.ClickSearchAndCreateItemLink();
    await browser.sleep(5000);
    await this.SearchPage.ClickContentSourcesDropdownArrow();
    await browser.sleep(3000);
    await this.SearchPage.ClickItemLibraryContent();
    await browser.sleep(3000);
    await this.SearchPage.EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription1);
    await browser.sleep(5000);
    await this.SearchPage.ClickSearchButton();
    await browser.sleep(5000);
    await this.SearchPage.ClickFirstItemReturnedFromSearch();
    await browser.sleep(5000);
    await this.SearchPage.ClickTakeoffItemButton();
    await browser.sleep(5000);
    if (graphical === CustomItemListsResources.Graphical) {
      const xArray = [
        CoordinatesResources.XCoord687,
        CoordinatesResources.XCoord687,
        CoordinatesResources.XCoord721,
        CoordinatesResources.XCoord721,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord139,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord139,
      ];
      await this.AnnotationHelper.MoveMouseToXYCoordsArrayClick(xArray, yArray);
      await browser.sleep(3000);
    } else {
      await this.TicksheetPage.EnterValueInQuantity(CustomItemListsResources.Quantity);
      await browser.sleep(3000);
    }

    if (graphical === CustomItemListsResources.Graphical) {
      await this.GraphicalTakeoffPage.ClickDoneButton();
    } else {
      await this.TicksheetPage.ClickDoneButton();
    }

    await browser.sleep(3000);
    await this.TicksheetPage.ClickNextSummaryButton();
    await browser.sleep(3000);
    await this.TicksheetPage.ClickNextCloseoutButton();
    await browser.sleep(5000);
  }

  public async GraphicalTakeoffWithCustomItems(company, _estimate) {
    await this.FullScreenTakeoffWithCustomItems(company, _estimate, CustomItemListsResources.Graphical);
  }

  public async NavigateToMyContent() {
    await this.HeaderPage.ClickUserSettings();
    await browser.sleep(3000);
    await this.HeaderPage.ClickItemManagerLink();
    await browser.sleep(3000);
  }

  public async OpenContentSearch() {
    await this.TicksheetPage.ClickSearchAndCreateItemLink();
    await browser.sleep(5000);
    await this.SearchPage.ClickContentSourcesDropdownArrow();
    await browser.sleep(3000);
    await this.SearchPage.ClickItemLibraryContent();
    await browser.sleep(3000);
  }

  public async OpenNewContentSearch() {
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickSearchIcon();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(3000);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(BranchWiringResources.ItemLibrary);
    await browser.sleep(3000);
  }

  public async RenameFolder(name, revisedName) {
    await this.NavigateToMyContent();
    await browser.sleep(3000);
    await this.CreateFolder(name);
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickEditNameButton();
    await browser.sleep(3000);
    await this.ModalPage.EnterValueInTextbox(revisedName, true);
    await browser.sleep(3000);
    await this.ModalPage.ClickSubmitButton();
    await browser.sleep(3000);
  }
  
  public async RenameItemList(name, revisedName) {
    await this.NavigateToMyContent();
    await browser.sleep(3000);
    await this.CreateItemList(name);
    await browser.sleep(3000);
    await this.ItemManagerPage.ClickEditNameButton();
    await browser.sleep(3000);
    await this.ModalPage.EnterValueInTextbox(revisedName, true);
    await browser.sleep(3000);
    await this.ModalPage.ClickSubmitButton();
    await browser.sleep(3000);
  }

} // end ItemManagerHelper
