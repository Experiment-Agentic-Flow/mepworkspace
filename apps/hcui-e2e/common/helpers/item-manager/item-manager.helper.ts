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
import * as BranchWiringResources from '../../../common/resources/estimates/estimate-setup/systems/branch-wiring.resources.json';
import * as PotableWaterColdResources from '../../../common/resources/estimates/estimate-setup/systems/potable-water-cold.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';
import { SystemsPage } from '../../../page-models/estimates/estimate-setup/systems/systems.page';
import { GraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/graphical-takeoff.page';
import { NewGraphicalTakeoffPage } from '../../../page-models/estimates/takeoff/new-graphical-takeoff.page';
import { SearchPage } from '../../../page-models/estimates/takeoff/search.page';
import { TicksheetPage } from '../../../page-models/estimates/takeoff/ticksheet.page';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';
import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';
import { EstimatesHelper } from '../estimates/estimates.helper';
import { ProjectsHelper } from '../estimates/projects.helper';

export class ItemManagerHelper {
  constructor() {
    this.AnnotationHelper = new AnnotationHelper();
    this.CustomItemPage = new CustomItemPage();
    this.DrawingsHelper = new DrawingsHelper();
    this.EstimatesHelper = new EstimatesHelper();
    this.ProjectsHelper = new ProjectsHelper();
    this.GraphicalTakeoffHelper = new GraphicalTakeoffHelper();
    this.GraphicalTakeoffPage = new GraphicalTakeoffPage();
    this.HeaderPage = new HeaderPage();
    this.ItemManagerPage = new ItemManagerPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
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
  ProjectsHelper: ProjectsHelper;
  GraphicalTakeoffHelper: GraphicalTakeoffHelper;
  GraphicalTakeoffPage: GraphicalTakeoffPage;
  HeaderPage: HeaderPage;
  ItemManagerPage: ItemManagerPage;
  LeftHandMenuPage: LeftHandMenuPage;
  ModalHelper: ModalHelper;
  ModalPage: ModalPage;
  NavigationHelper: NavigationHelper;
  NewGraphicalTakeoffPage: NewGraphicalTakeoffPage;
  SearchPage: SearchPage;
  SystemsPage: SystemsPage;
  TicksheetPage: TicksheetPage;

  public async AddCustomItemInFolderAndCustomItemAtRoot(company) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.DisplayAddNewFolderModal();
    await browser.sleep(500);
    await this.ModalHelper.AddNewFolder(CustomItemListsResources.CustomFolder1);
    await browser.sleep(500);
    await this.ItemManagerPage.DoubleClickFirstFolderDisplayed();
    await browser.sleep(500);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(500);
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
    await browser.sleep(500);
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
    await browser.sleep(500);

    await this.CustomItemPage.ClickItemLibraryBreadcrumb();
    await browser.sleep(500);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(500);
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList2);
    await browser.sleep(500);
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
    await browser.sleep(500);
  }

  public async Cleanup() {
    await this.ProjectsHelper.DeleteAllProjects();
    await browser.sleep(5000);
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.DeleteAllFoldersDisplayed();
    await browser.sleep(500);
    await this.DeleteAllItemListsDisplayed();
    await browser.sleep(500);
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);
  }

  public async CreateAnyEstimate(company, _estimate, graphical?) {
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);

    const estimate = new Estimate(_estimate);
    switch (company) {
      case CompanySettingsResources.CHMech:
      case CompanySettingsResources.CHElec:
      case CompanySettingsResources.UKMech:
      case CompanySettingsResources.UKElec:
        await this.EstimatesHelper.CreateFirstEstimate(estimate, company);
        break;
      default:
        await this.EstimatesHelper.CreateFirstEstimate(estimate);
        break;
    }
    await browser.sleep(1500);

    if (graphical === CustomItemListsResources.Graphical) {
      await this.DrawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await browser.sleep(1500);
    }

    graphical
      ? await this.LeftHandMenuPage.ClickTakeoffLink()
      : await this.LeftHandMenuPage.ClickTakeoffLink('fullScreen');

    await browser.sleep(1500);

    if (graphical === CustomItemListsResources.Graphical) {
      switch (company) {
        case CompanySettingsResources.UKMech:
        case CompanySettingsResources.UKElec:
        case CompanySettingsResources.CHMech:
        case CompanySettingsResources.CHElec:
          await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(PotableWaterColdResources.MetricScale);
          break;
        case CompanySettingsResources.USMech:
        case CompanySettingsResources.CAMech:
        case CompanySettingsResources.USElec:
        case CompanySettingsResources.CAElec:
          await this.NewGraphicalTakeoffPage.ClickItemToSelectInScaleDropdown(PotableWaterColdResources.Scale);
        default:
          break;
      }
      await browser.sleep(1500);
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
    ItemListName == null
      ? await this.ItemManagerPage.DoubleClickFirstItemListDisplayed()
      : await this.ItemManagerPage.DoubleClickSpecificItemListDisplayed(ItemListName);

    await browser.sleep(500);
    await this.CustomItemPage.ClickCreateItemButton();
    await browser.sleep(500);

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
    await browser.sleep(500);
    await this.CustomItemPage.ClickCreateButtonOnSlidout();
    await browser.sleep(500);

    // I think there is a bug here so commented out for now and will add back in when fixed
    // await this.CustomItemPage.ClickCreateItemButton();
    // await browser.sleep(500);
  }

  public async CreateFolder(folderName) {
    await this.DisplayAddNewFolderModal();
    await browser.sleep(500);
    await this.ModalHelper.AddNewFolder(folderName);
    await browser.sleep(500);
  }

  public async CreateItemList(listName) {
    await this.DisplayAddNewItemListModal();
    await browser.sleep(500);
    await this.ModalHelper.AddNewItemList(listName);
    await browser.sleep(500);
  }

  public async DeleteFirstFolderDisplayed() {
    await this.ItemManagerPage.ClickFirstFolderDisplayed();
    await this.ItemManagerPage.ClickDeleteButton();
    await this.ItemManagerPage.ClickDeleteButtonPopup();
  }

  public async DeleteAllFoldersDisplayed() {
    let countOfFolders = await this.ItemManagerPage.ReturnCountOfAllFoldersDisplayed().then(function (x1) {
      return x1;
    });

    for (let i = 0; i < (await countOfFolders); i++) {
      await this.ItemManagerPage.ClickFirstFolderDisplayed();
      await browser.sleep(500);
      await this.ItemManagerPage.ClickDeleteButton();
      await browser.sleep(500);
      await this.ItemManagerPage.ClickDeleteButtonPopup();
      await browser.sleep(500);
    }
  }

  public async DeleteFirstItemListDisplayed() {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickFirstItemListDisplayed();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickDeleteButton();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(500);
  }

  public async DeleteItemListDisplayed(itemListName) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.ItemManagerPage.SelectItemListDisplayed(itemListName);
    await browser.sleep(500);
    await this.ItemManagerPage.ClickDeleteButton();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(500);
  }

  public async DeleteAllItemListsDisplayed() {
    let countOfItemLists = await this.ItemManagerPage.ReturnCountOfAllItemListDisplayed().then(function (x) {
      return x;
    });

    for (let i = 0; i < (await countOfItemLists); i++) {
      await this.ItemManagerPage.ClickFirstItemListDisplayed();
      await browser.sleep(1500);
      await this.ItemManagerPage.ClickDeleteButton();
      await browser.sleep(1500);
      await this.ItemManagerPage.ClickDeleteButtonPopup();
      await browser.sleep(1500);
    }
  }

  public async DisplayAddNewFolderModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickAddNewFolderButton();
    await browser.sleep(500);
  }

  public async DisplayAddNewItemListModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickAddNewItemListButton();
    await browser.sleep(500);
  }

  public async DisplayAddNewTakeoffListModal() {
    await this.ItemManagerPage.ClickAddNewTakeoffListButton();
    await browser.sleep(500);
    await this.ItemManagerPage.ClickAddNewButtonOldId();
    await browser.sleep(500);
  }

  public async DrilldownEmptyItemsSearchFullscreenlTakeoff(company, _estimate) {
    await this.DrilldownEmptyItemsSearchGraphicalTakeoff(company, _estimate);
  }

  public async DrilldownEmptyItemsSearchGraphicalTakeoff(company, _estimate, graphical?) {
    graphical == null
      ? await this.CreateAnyEstimate(company, _estimate)
      : await this.CreateAnyEstimate(company, _estimate, graphical);

    await this.OpenNewContentSearch();
  }

  public async DrilldownSearchFullscreenTakeoff(company, _estimate) {
    await this.DrilldownSearchGraphicalTakeoff(company, _estimate);
  }

  public async DrilldownSearchGraphicalTakeoff(company, _estimate, graphical?) {
    // step 1
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.CreateFolder('Folder1');
    await browser.sleep(1500);
    await this.CreateFolder('Folder5');
    await browser.sleep(1500);
    await this.CreateFolder('Folder2');
    await browser.sleep(1500);
    await this.CreateFolder('Folder4');
    await browser.sleep(1500);
    await this.CreateFolder('Folder3');
    await browser.sleep(1500);

    await this.CreateItemList('List4');
    await browser.sleep(1500);
    await this.CreateItemList('List1');
    await browser.sleep(1500);
    await this.CreateItemList('List3');
    await browser.sleep(1500);
    await this.CreateItemList('List2');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);

    // Step 2
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);

    await this.CreateFolder('F5L1Folder3');
    await browser.sleep(1500);
    await this.CreateFolder('F5L1Folder1');
    await browser.sleep(1500);
    await this.CreateFolder('F5L1Folder2');
    await browser.sleep(1500);

    await this.CreateItemList('F5L1List3');
    await browser.sleep(1500);
    await this.CreateItemList('F5L1List1');
    await browser.sleep(1500);
    await this.CreateItemList('F5L1List4');
    await browser.sleep(1500);
    await this.CreateItemList('F5L1List2');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    // Step 3
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);

    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('F5L1Folder1');
    await browser.sleep(1500);

    await this.CreateFolder('F5F1L2Folder3');
    await browser.sleep(1500);
    await this.CreateFolder('F5F1L2Folder2');
    await browser.sleep(1500);
    await this.CreateFolder('F5F1L2Folder1');
    await browser.sleep(1500);

    await this.CreateItemList('F5F1L2List3');
    await browser.sleep(1500);
    await this.CreateItemList('F5F1L2List1');
    await browser.sleep(1500);
    await this.CreateItemList('F5F1L2List2');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('F5L1Folder1');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('Folder5');
    await browser.sleep(1500);
    await this.ItemManagerPage.DoubleClickAnyFolderDisplayed('F5L1Folder1');
    await browser.sleep(1500);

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
    await browser.sleep(1500);

    // Step 4
    graphical == null
      ? await this.CreateAnyEstimate(company, _estimate)
      : await this.CreateAnyEstimate(company, _estimate, graphical);

    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickLibraryIcon();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await browser.sleep(1500);
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect('Item Library');
    await browser.sleep(1500);

    // Drilldown stuff
    await this.SearchPage.ClickAllItemLibraryToggleArrowChevronsByName('Folder5');
    await browser.sleep(1500);
    await this.SearchPage.ClickAllItemLibraryCategoryChildSubFoldersByName('F5L1Folder1');
    await browser.sleep(1500);
    await this.SearchPage.ClickAllItemLibraryCategoryChildSubFoldersByName('F5F1L2List3');
    await browser.sleep(1500);
  }

  public async CreateDuplicateFolder(name) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.CreateFolder(name);
    await browser.sleep(500);
    await this.DisplayAddNewFolderModal();
    await browser.sleep(500);
    await this.ModalPage.EnterValueInTextbox(name);
    await browser.sleep(500);
  }

  public async CreateDuplicateItemList(name) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.CreateItemList(name);
    await browser.sleep(500);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(500);
    await this.ModalPage.EnterValueInTextbox(name);
    await browser.sleep(500);
  }

  public async EditItem(region, initialData, editedData) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.DisplayAddNewItemListModal();
    await browser.sleep(500);
    await this.ModalHelper.AddNewItemList(CustomItemListsResources.CustomItemList1);
    await browser.sleep(500);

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
    await browser.sleep(500);

    await this.CustomItemPage.ClickSelectRow(0);
    await browser.sleep(500);
    await this.CustomItemPage.ClickEditPencil();
    await browser.sleep(500);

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

    await browser.sleep(500);
    await this.CustomItemPage.ClickSaveButton();
    await browser.sleep(500);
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
    await browser.sleep(500);
    if (CatalogNumber != null) {
      await this.CustomItemPage.EnterValueInCatalogNumber(CatalogNumber);
    }
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInPriceTextbox(Price);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInLaborTextbox(Labor);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInPriceLaborUnitTextbox(PriceLaborUnit);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInSizeOneTextbox(SizeOne);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInSizeTwoTextbox(SizeTwo);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInSizeThreeTextbox(SizeThree);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInMaterialTextbox(Material);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInItemTypeTextbox(ItemType);
    await browser.sleep(500);
    await this.CustomItemPage.EnterValueInManufacturerTextbox(Manufacturer);
    await browser.sleep(500);
    await this.CustomItemPage.ClickQuantityIsSelectorDropdown();
    await browser.sleep(500);

    if (QuantityIs === CustomItemListsResources.LengthBased) {
      await this.CustomItemPage.SelectLengthBased();
    } else {
      await this.CustomItemPage.SelectCountBased();
    }
    await browser.sleep(500);
  }

  public async FullScreenTakeoffWithCustomItems(company, _estimate, graphical?) {
    await this.AddCustomItemInFolderAndCustomItemAtRoot(company);
    await this.LeftHandMenuPage.ClickProjectsLink();
    await browser.sleep(3000);
    const estimate = new Estimate(_estimate);
    switch (company) {
      case CompanySettingsResources.CHMech:
      case CompanySettingsResources.CHElec:
      case CompanySettingsResources.UKMech:
      case CompanySettingsResources.UKElec:
        await this.EstimatesHelper.CreateFirstEstimate(estimate, company);
        break;
      default:
        await this.EstimatesHelper.CreateFirstEstimate(estimate);
        break;
    }

    if (graphical === CustomItemListsResources.Graphical) {
      await this.DrawingsHelper.UploadAnyDrawingFile(DrawingsResources.WCO);
      await browser.sleep(5000);
    }

    await this.LeftHandMenuPage.ClickTakeoffLink();
    await browser.sleep(500);

    if (graphical === CustomItemListsResources.Graphical) {
      switch (company) {
        case CompanySettingsResources.USMech:
        case CompanySettingsResources.USElec:
        case CompanySettingsResources.CAMech:
        case CompanySettingsResources.CAElec:
          await this.GraphicalTakeoffHelper.SelectScaleAndClickStartTakeoff(BranchWiringResources.OneEighthScale);
          break;
        case CompanySettingsResources.UKMech:
        case CompanySettingsResources.UKElec:
        case CompanySettingsResources.CHMech:
        case CompanySettingsResources.CHElec:
          await this.GraphicalTakeoffHelper.SelectScaleAndClickStartTakeoff(BranchWiringResources.MetricScale);
          break;
        default:
          break;
      }
      await browser.sleep(500);
    } else {
      await this.TicksheetPage.ClickStartTakeoffButton();
    }

    await this.TicksheetPage.ClickSearchAndCreateItemLink();
    await this.SearchPage.ClickContentSourcesDropdownArrow();
    await this.SearchPage.ClickItemLibraryContent();
    await this.SearchPage.EnterValueInTypeHereToSearchTextbox(CustomItemListsResources.CustomItemDescription1);
    await this.SearchPage.ClickSearchButton();
    await this.SearchPage.ClickFirstItemReturnedFromSearch();
    await this.SearchPage.ClickTakeoffItemButton();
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
    } else {
      await this.TicksheetPage.EnterValueInQuantity(CustomItemListsResources.Quantity);
    }

    if (graphical === CustomItemListsResources.Graphical) {
      await this.GraphicalTakeoffPage.ClickDoneButton();
    } else {
      await this.TicksheetPage.ClickDoneButton();
    }

    await this.LeftHandMenuPage.ClickSummaryLink();
    await this.LeftHandMenuPage.ClickCloseoutLink();
  }

  public async GraphicalTakeoffWithCustomItems(company, _estimate) {
    await this.FullScreenTakeoffWithCustomItems(company, _estimate, CustomItemListsResources.Graphical);
  }

  public async OpenContentSearch() {
    await this.TicksheetPage.ClickSearchAndCreateItemLink();
    await this.SearchPage.ClickContentSourcesDropdownArrow();
    await this.SearchPage.ClickItemLibraryContent();
  }

  public async OpenNewContentSearch() {
    await this.NewGraphicalTakeoffPage.ClickLibraryIcon();
    await this.NewGraphicalTakeoffPage.ClickContentSource();
    await this.NewGraphicalTakeoffPage.ClickContentSourceToSelect(BranchWiringResources.ItemLibrary);
  }

  public async RenameFolder(name, revisedName) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.CreateFolder(name);
    await browser.sleep(500);
    await this.ItemManagerPage.ClickEditNameButton();
    await browser.sleep(500);
    await this.ModalPage.EnterValueInTextbox(revisedName, true);
    await browser.sleep(500);
    await this.ModalPage.ClickSubmitButton();
    await browser.sleep(500);
  }

  public async RenameItemList(name, revisedName) {
    await this.LeftHandMenuPage.ClickMyContentLink();
    await browser.sleep(500);
    await this.CreateItemList(name);
    await browser.sleep(500);
    await this.ItemManagerPage.ClickEditNameButton();
    await browser.sleep(500);
    await this.ModalPage.EnterValueInTextbox(revisedName, true);
    await browser.sleep(500);
    await this.ModalPage.ClickSubmitButton();
    await browser.sleep(500);
  }
} // end ItemManagerHelper
