using hcui_e2e.Helpers.Summary;
using hcui_e2e.Helpers.Takeoff.WBS;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.FavoritesLists;
using hcui_e2e.Pages.ItemLibrary;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Pages;
using System.Collections.Generic;

namespace hcui_e2e.Helpers.Takeoff.Library.ItemLibrary
{
  public class ItemLibraryHelper
  {
    private ContentSearchPage _contentSearchPage;
    private FavoritesListsPage _favoritesListsPage;
    private ItemLibraryPage _itemLibraryPage;
    private ItemsPage _itemsPage;
    private ProjectsPage _projectsPage;
    private SummaryHelper _summaryHelper;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public ItemLibraryHelper(
        ContentSearchPage contentSearchPage, Spinners spinner, SummaryHelper summaryHelper,
         FavoritesListsPage favoritesListsPage, ItemLibraryPage itemLibraryPage, ProjectsPage projectsPage, ItemsPage itemsPage,
       WaitHelper waitHelper, WBSHelper wbsHelper
       )
    {
      _contentSearchPage = contentSearchPage;
      _favoritesListsPage = favoritesListsPage;
      _itemLibraryPage = itemLibraryPage;
      _itemsPage = itemsPage;
      _projectsPage = projectsPage;
      _summaryHelper = summaryHelper;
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

    public void CreateItem(List<EstimateLineItemData> items, int listIndex, Common.ToastMessage toastMessage, bool quantityIs = false)
    {
      _itemsPage.WaitForGreenToastMessageToBeInvisible();

      _itemsPage.ClickItemDisplayed(listIndex);

      _favoritesListsPage.IsDeleteListItemButtonEnabled();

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
    }

    public void CreateItemAllFields(List<EstimateLineItemData> items, int listIndex, Common.ToastMessage toastMessage, bool quantityIs = false)
    {
      _itemsPage.WaitForGreenToastMessageToBeInvisible();

      _itemsPage.ClickItemDisplayed(listIndex);

      _favoritesListsPage.IsDeleteListItemButtonEnabled();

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

        _itemsPage.EnterLabor2(item.Labor2);

        _itemsPage.EnterLabor3(item.Labor3);

        _itemsPage.EnterNecaNormal(item.NecaNormal);

        _itemsPage.EnterNecaDifficult(item.NecaDifficult);

        _itemsPage.EnterNecaVeryDifficult(item.NecaVeryDifficult);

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

      _itemsPage.EditItemWithValidation(item.ItemDescription);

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

      _itemsPage.IsDeleteButtonDisabled();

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
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickItemsTab();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void CommonStepsToSelectContentSourceFromLibraryInGraphical(string contentSource)
    {
      _contentSearchPage.ClickItemsTab();
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void SearchForItemLibrary(string contentSource)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource);
      _waitHelper.PowerNap("large");
      _contentSearchPage.ClickFirstItemListName();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForItemLibraryInGraphical(string contentSource)
    {
      CommonStepsToSelectContentSourceFromLibraryInGraphical(contentSource);
      _contentSearchPage.ClickFirstItemListName();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeoffItem(EstimateLineItemData item, string quantity)
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowMyContent();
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
      if (!string.IsNullOrEmpty(item.Area))
      {
        _wbsHelper.SetWBSTag(item.Area, item);
      }
    }

    public void AddCompanyValuesInTopazViewer(EstimateLineItemData searchItem, string fieldToFill, int index, bool scroll, bool updateInItemLibrary)
    {
      _itemLibraryPage.EnterItemSearchText(searchItem.CatalogNumber);
      _itemLibraryPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _itemLibraryPage.WaitForTopazViewerGridToBeVisible();

      switch (fieldToFill)
      {
        case "netPrice":
          // Fill the net price field
          _summaryHelper.UpdateNetPrice(searchItem.NetPrice, index, scroll, updateInItemLibrary);
          break;

        case "discountMultiplier":
          // Fill the discount multiplier field
          _summaryHelper.UpdateDiscountMultiplier(searchItem.DiscountMultiplier, index, scroll, updateInItemLibrary);
          break;

        case "labor":
          // Fill the labor field
          _summaryHelper.UpdateLabor(searchItem.Labor, index, scroll, updateInItemLibrary);
          break;

        case "NECA":
          // Fill the labor field
          _summaryHelper.UpdateLabor(searchItem.Labor, index, scroll, updateInItemLibrary);
          break;

        case "RevertNetPriceAndLabor":
          // Revert back the NetPrice and Labor if it Fails or pass
          _summaryHelper.UpdateNetPrice(searchItem.NetPrice, index, scroll, updateInItemLibrary);
          _summaryHelper.UpdateLabor(searchItem.Labor, index, scroll, updateInItemLibrary);
          break;
      }
    }
  }
}
