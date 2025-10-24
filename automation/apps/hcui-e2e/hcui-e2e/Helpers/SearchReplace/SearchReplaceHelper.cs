using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using System.Collections.Generic;

namespace hcui_e2e.Helpers.SearchReplace
{
  public class SearchReplaceHelper
  {
    private SearchAndReplacePage _searchAndReplacePage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private AssertHelper.AssertHelper _assertHelper;
    private ProjectHelper _projectHelper;
    private int Index = 0;
    private int[] xyCoords = { 348, 0, 0, 0 };

    public SearchReplaceHelper(SearchAndReplacePage searchAndReplacePage, Spinners spinners, WaitHelper waitHelper, AuditTrailPage auditTrailPage, AuditTrailHelper auditTrailHelper, ContentSearchPage contentSearchPage, Spinners spinner, AssertHelper.AssertHelper assertHelper, ProjectHelper projectHelper)
    {
      _searchAndReplacePage = searchAndReplacePage;
      _spinners = spinners;
      _waitHelper = waitHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _assertHelper = assertHelper;
      _projectHelper = projectHelper;
    }

    public void FirstCommonStepsBeforeReplace(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("takeoff");
      _searchAndReplacePage.ClickLibraryLink();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("takeoff");
      _searchAndReplacePage.ClickContentSourcesDropdownArrow();
      _searchAndReplacePage.SelectContentSource(contentSource);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void ClickOnReplaceItemButton()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void NavigateToAuditTrailAndSelectAnItemToReplace(int itemToReplaceindex, bool graphicalTakeoff = false)
    {
      if (graphicalTakeoff)
      {
        _contentSearchPage.ClickAuditTrailLink();
        _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
        _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      }
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
    }

    public void SearchReplaceWithCustomItemInAuditTrail(int itemToReplaceindex, int lineItemRowIndex = 0, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SelectCustomItem(lineItemRowIndex);
      ClickOnReplaceItemButton();
    }

    public void SearchReplaceWithTradeServiceItemInAuditTrail(int itemToReplaceindex, EstimateLineItemData item, bool shouldReplaceMultipleInstance = false, bool graphicalTakeoff = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex, graphicalTakeoff);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectTradeServiceItem(item);
      ClickOnReplaceItemButton();
    }

    public void SearchReplaceWithItemLibraryItemInAuditTrail(int itemToReplaceindex, EstimateLineItemData item, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectItemLibraryItem(item);
      ClickOnReplaceItemButton();
    }

    public void SearchReplaceWithFavoriteItemInAuditTrail(int itemToReplaceindex, int index, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectFavoriteItem(index);
      ClickOnReplaceItemButton();
    }

    public void SearchReplaceWithSecondItemLibraryItemInAuditTrail(int itemToReplaceindex, EstimateLineItemData item, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectSecondItemLibraryItem(item);
      ClickOnReplaceItemButton();
    }

    public void SelectCustomItem(int lineItemRowindex)
    {
      _searchAndReplacePage.ClickCustomItemsLink();
      _searchAndReplacePage.WaitForCatalogNumberHeaderToBeVisible();
      _searchAndReplacePage.ClickOnLineItem(lineItemRowindex);
    }

    public void SearchAndSelectTradeServiceItem(EstimateLineItemData item)
    {
      FirstCommonStepsBeforeReplace(item.Source);
      _searchAndReplacePage.EnterDataInContentSourceSearchTextbox(item.SearchString);
      _searchAndReplacePage.ClickSearchButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRowTradeService();
    }

    public void SearchAndSelectItemLibraryItem(EstimateLineItemData item)
    {
      FirstCommonStepsBeforeReplace(item.Source);
      _searchAndReplacePage.ClickItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
    }

    public void SearchAndSelectFavoriteItem(int index)
    {
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      _searchAndReplacePage.ClickFavoritesLink();
      _searchAndReplacePage.ClickItemListName(index);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchAndSelectSecondItemLibraryItem(EstimateLineItemData item)
    {
      FirstCommonStepsBeforeReplace(item.Source);
      _searchAndReplacePage.ClickSecondItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
    }

    public void CheckSingleOrMultipleInstance(bool shouldReplaceMultipleInstance)
    {
      if (shouldReplaceMultipleInstance)
      {
        _searchAndReplacePage.ClickReplaceMultipleInstanceCheckBox();
      }
    }

    public void VerifyMultipleRowsAfterReplaceInTheAuditGrid(string region, List<EstimateLineItemData> estimateLineItemDataList)
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      for (int index = 0; index < estimateLineItemDataList.Count; index++)
      {
        _assertHelper.AssertHelper_AuditTrailGrid(region, estimateLineItemDataList[index], index);
        _auditTrailPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      _projectHelper.DeleteAllProjects();
    }

    public void VerifyAfterReplaceInTheAuditGrid(string region, EstimateLineItemData estimateLineItemData, int lineItemRowindex)
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(region, estimateLineItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
    }

    /*public void SelectSize(string size)
    {
      if (_searchAndReplacePage.IsSelectSizeDisplayed())
      {
        _searchAndReplacePage.ClickSelectSizeDropDownArrow();
        _searchAndReplacePage.ClickSelectSize();
        _searchAndReplacePage.SelectSize(size);
      }
    }*/

    private string GetIndustryOrDefault(string regionIndustry)
    {
      switch (regionIndustry)
      {
        case "CAMech":
        case "USMech":
        case "UKMech":
          return "Mechanical";

        default:
          return "Electrical";
      }
    }
  }
}
