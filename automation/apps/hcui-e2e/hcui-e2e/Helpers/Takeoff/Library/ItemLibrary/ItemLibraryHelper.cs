using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using System.Collections.Generic;
using Xunit;

namespace hcui_e2e.Helpers.Takeoff.Library.ItemLibrary
{
  public class ItemLibraryHelper
  {
    private ContentSearchPage _contentSearchPage;
    private FavoritesListsPage _favoritesListsPage;
    private ItemLibraryPage _itemLibraryPage;
    private ItemsPage _itemsPage;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public ItemLibraryHelper(
        ContentSearchPage contentSearchPage, Spinners spinner,
        FavoritesListsPage favoritesListsPage, ItemLibraryPage itemLibraryPage, ProjectsPage projectsPage, ItemsPage itemsPage,
       WaitHelper waitHelper, WBSHelper wbsHelper
       )
    {
      _contentSearchPage = contentSearchPage;
      _favoritesListsPage = favoritesListsPage;
      _itemLibraryPage = itemLibraryPage;
      _itemsPage = itemsPage;
      _projectsPage = projectsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void CreateAnItem(EstimateLineItemData item, int rowIndex, Common.ToastMessage toastMessage, bool quantityIs = false)
    {
      _itemsPage.ClickItemDisplayed(rowIndex);

      _itemsPage.IsCreateItemButtonEnabled();

      _itemsPage.ClickCreateItemButton();

      _itemsPage.EnterCatalogNumber(item.CatalogNumber);

      _itemsPage.EnterItemDescription(item.ItemDescription);

      _itemsPage.EnterSize(item.Size);

      _itemsPage.EnterMaterial(item.Material);

      _itemsPage.EnterItemType(item.ItemType);

      _itemsPage.EnterManufacturer(item.Manufacturer);

      _itemsPage.EnterPrice(item.Price);

      _itemsPage.EnterPriceUnit(item.PriceUnit);

      _itemsPage.EnterLabor(item.Labor);

      _itemsPage.EnterLaborUnit(item.LaborUnit);

      if (quantityIs == false)
      {
        _itemsPage.SelectCountQuantityIs(item.MeasureType);
      }
      else
      {
        _itemsPage.SelectLengthQuantityIs(item.MeasureType);
      }

      _itemsPage.HitTabKey();

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _itemsPage.WaitForGreenToastMessageToBeVisible();

      _itemsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void CreateItem(List<EstimateLineItemData> items, int listIndex, Common.ToastMessage toastMessage, bool quantityIs = false, bool secondItemquantityIs = false)
    {
      _itemsPage.ClickItemDisplayed(listIndex);

      foreach (var item in items)
      {
        _itemsPage.ClickCreateItemButton();

        _itemsPage.EnterCatalogNumber(item.CatalogNumber);

        _itemsPage.EnterItemDescription(item.ItemDescription);

        _itemsPage.EnterSize(item.Size);

        _itemsPage.EnterMaterial(item.Material);

        _itemsPage.EnterItemType(item.ItemType);

        _itemsPage.EnterManufacturer(item.Manufacturer);

        _itemsPage.EnterPrice(item.Price);

        _itemsPage.EnterPriceUnit(item.PriceUnit);

        _itemsPage.EnterLabor(item.Labor);

        _itemsPage.EnterLaborUnit(item.LaborUnit);

        if (quantityIs || secondItemquantityIs == false)
        {
          _itemsPage.SelectCountQuantityIs(item.MeasureType);
        }
        else
        {
          _itemsPage.SelectLengthQuantityIs(item.MeasureType);
        }

        _itemsPage.HitTabKey();

        _spinner.WaitForTinyBlueSpinnerToBeInvisible();

        _itemsPage.WaitForGreenToastMessageToBeVisible();

        _itemsPage.VerifyGreenToastMessage(toastMessage.Message);
      }
    }

    public void DeleteAnItem(string rowIndexOfItem, Common.ToastMessage toastMessage)
    {
      _itemsPage.IsCreateItemButtonEnabled();
      _itemsPage.IsDeleteButtonEnabled();
      _itemsPage.ClickRowSelector(rowIndexOfItem);
      _itemsPage.ClickDeleteButton();
      _itemsPage.ClickYesRemoveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemsPage.WaitForGreenToastMessageToBeVisible();
      _itemsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void EditAnItemAfterCreating(EstimateLineItemData item, Common.ToastMessage toastMessage, bool quantityIs = false)
    {
      _itemsPage.IsCreateItemButtonEnabled();

      _itemsPage.IsDeleteButtonEnabled();

      _itemsPage.UpdateItemDescription();

      _itemsPage.IsUniqueWarningMessageDisplayed();

      _itemsPage.VerifyValidationErrorMessage(item.ValidationMessage);

      _itemsPage.EnterItemDescription(item.ItemDescription);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterSize(item.Size);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterMaterial(item.Material);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterItemType(item.ItemType);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterManufacturer(item.Manufacturer);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterPrice(item.Price);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterPriceUnit(item.PriceUnit);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterLabor(item.Labor);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      _itemsPage.EnterLaborUnit(item.LaborUnit);

      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      if (quantityIs == false)
      {
        _itemsPage.SelectCountQuantityIs(item.MeasureType);
      }
      else
      {
        _itemsPage.SelectLengthQuantityIs(item.MeasureType);
      }

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      _itemsPage.WaitForGreenToastMessageToBeVisible();

      _itemsPage.VerifyGreenToastMessage(toastMessage.Message);
    }

    public void CommonStepsForMyContentSetUp()
    {
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      _itemLibraryPage.ClickMenuProjects();
      _waitHelper.WaitUntilUrlContains("projects");
      _projectsPage.WaitUntilCreateButtonVisible();
      if (_favoritesListsPage.IsMyContentMenuIsCollapsed())
      {
        _favoritesListsPage.ClickMenuMyContent();
      }
      _itemLibraryPage.ClickItemLibrary();
      _waitHelper.WaitUntilUrlContains("mycontent");
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
    }

    public void CommonStepsToSelectContentSourceFromLibrary(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    //CreateMultipleItemLists
    public void CreateItem(EstimateLineItemData item, bool quantityIs = false)
    {
      _itemsPage.DoubleClickItemListDisplayed();
      CommonStepsToCreateItemList(item, quantityIs);
    }

    //CreateMultipleItemLists

    public void CreateItemList(string itemListName)
    {
      CommonStepsForMyContentSetUp();
      CommonStepsToCreateFirstItemList(itemListName);
    }

    public void CreateMultipleItemLists(string itemListName1, string itemListName2, EstimateLineItemData item1, EstimateLineItemData item2, bool firstItemquantityIs = false, bool secondItemquantityIs = false)
    {
      DeleteAllFolders();
      DeleteAllItemLists();
      CreateItemList(itemListName1);
      CreateItem(item1, firstItemquantityIs);
      CreateSecondItemList(itemListName2);
      CreateSecondItem(item2, secondItemquantityIs);
    }

    //CreateMultipleItemLists
    public void CreateSecondItem(EstimateLineItemData item, bool quantityIs = false)
    {
      _itemsPage.DoubleClickSecondItemListDisplayed();
      CommonStepsToCreateItemList(item, quantityIs);
    }

    //CreateMultipleItemLists

    public void CreateSecondItemList(string itemListName)
    {
      CommonStepsForMyContentSetUp();
      CommonStepsToCreateSecondItemList(itemListName);
    }

    //CreateMultipleItemLists
    public void DeleteAllFolders()
    {
      CommonStepsForMyContentSetUp();
      var count = _itemLibraryPage.CountOfAllFoldersDisplayed();

      for (int i = 0; i < count; i++)
      {
        _itemLibraryPage.ClickFirstFolderName();
        _itemLibraryPage.ClickDeleteButton();
        _waitHelper.PowerNap("medium");
        _itemLibraryPage.ClickYesDeleteButton();
        _itemLibraryPage.WaitForYesDeleteButtonToBeInvisible();
      }
    }

    public void DeleteAllItemLists()
    {
      CommonStepsForMyContentSetUp();
      var count = _itemLibraryPage.CountOfAllItemListsDisplayed();

      for (int i = 0; i < count; i++)
      {
        _itemLibraryPage.ClickFirstItemListName();
        _itemLibraryPage.ClickDeleteButton();
        _waitHelper.PowerNap("medium");
        _itemLibraryPage.ClickYesDeleteButton();
        _itemLibraryPage.WaitForYesDeleteButtonToBeInvisible();
      }
    }

    public void SearchForItemLibrary(string contentSource)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource);
      _contentSearchPage.ClickFirstItemListName();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeoffItem(EstimateLineItemData item, string quantity)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemsPage.ClickFirstDataRow();
      _itemsPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      switch (item.MeasureType)
      {
        case "Count Based":
          _itemsPage.EnterDataInCountTextbox(quantity);
          break;

        case "Length Based":
          _itemsPage.EnterDataInLengthTextbox(quantity);
          break;

        default:
          _itemsPage.EnterDataInCountTextbox(quantity);
          _itemsPage.EnterDataInLengthTextbox(quantity);
          break;
      }
      if (item.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(item.WorkBreakdown);
      }
    }

    private void CommonStepsToCreateItemList(EstimateLineItemData item, bool quantityIs = false)
    {
      _spinner.WaitForBackgroundSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _itemsPage.ClickCreateItemButton();
      _itemsPage.EnterItemDescription(item.ItemDescription);
      // _itemsPage.EnterCatalogueNumber(item.CatalogNumber);
      _itemsPage.EnterPrice(item.Price);
      _itemsPage.EnterLabor(item.Labor);
      _itemsPage.EnterPriceUnit(item.PriceUnit);
      _itemsPage.EnterLaborUnit(item.LaborUnit);
      if (item.SizeOne != "")
      {
        // _itemsPage.EnterSizeOne(item.SizeOne);
      }
      if (item.SizeTwo != "")
      {
        //_itemsPage.EnterSizeTwo(item.SizeTwo);
      }
      if (item.SizeThree != "")
      {
        //_itemsPage.EnterSizeThree(item.SizeThree);
      }
      _itemsPage.EnterMaterial(item.Material);
      _itemsPage.EnterItemType(item.ItemType);
      _itemsPage.EnterManufacturer(item.Manufacturer);

      if (quantityIs == false)
      {
        _itemsPage.SelectCountQuantityIs(item.MeasureType);
      }
      else
      {
        _itemsPage.SelectLengthQuantityIs(item.MeasureType);
      }
      _itemsPage.ClickAddNewCustomItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    private void CommonStepsToValidateItem(EstimateLineItemData item)
    {
      Assert.Equal(item.CatalogNumber, _itemsPage.CatalogNumberDisplayed(0));
      Assert.Equal(item.ItemDescription, _itemsPage.ItemDescriptionDisplayed(0));
      Assert.Equal(item.Size, _itemsPage.ItemSizeDisplayed(0));
      Assert.Equal(item.Material, _itemsPage.ItemMaterialDisplayed(0));
      Assert.Equal(item.ItemType, _itemsPage.ItemItemTypeDisplayed(0));
      Assert.Equal(item.Price, _itemsPage.ItemPriceDisplayed(0));
      Assert.Equal(item.Labor, _itemsPage.ItemLaborDisplayed(0));
      Assert.Equal(item.PriceUnit, _itemsPage.ItemPriceUnitDisplayed(0));
      Assert.Equal(item.LaborUnit, _itemsPage.ItemLaborUnitDisplayed(0));
      Assert.Equal(item.MeasureType, _itemsPage.ItemQuantityIsDisplayed(0));
    }

    #region Private Methods

    private void CommonStepsToCreateFirstItemList(string itemListName)
    {
      CommonStepsToSetupBeforeAddingItems(itemListName);
      _waitHelper.PowerNap("large");
      _itemLibraryPage.WaitForItemListToBeVisible();
    }

    private void CommonStepsToCreateSecondItemList(string itemListName)
    {
      CommonStepsToSetupBeforeAddingItems(itemListName);
      _itemLibraryPage.WaitForSecondItemListToBeVisible();
    }

    private void CommonStepsToSetupBeforeAddingItems(string itemListName)
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _itemLibraryPage.WaitForAddNewButtonToBeVisible();
      _waitHelper.PowerNap("large");
      _itemLibraryPage.ClickAddNewButton();
      _itemLibraryPage.ClickAddNewItemList();
      _itemLibraryPage.EnterItemListName(itemListName);
      _itemLibraryPage.ClickAddItemListButton();
    }

    #endregion Private Methods
  }
}
