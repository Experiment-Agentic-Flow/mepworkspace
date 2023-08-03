using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using System.Collections.Generic;
using System.Runtime.CompilerServices;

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
   
    public SearchReplaceHelper(SearchAndReplacePage searchAndReplacePage, Spinners spinners, WaitHelper waitHelper, AuditTrailPage auditTrailPage, AuditTrailHelper auditTrailHelper, ContentSearchPage contentSearchPage,Spinners spinner,AssertHelper.AssertHelper assertHelper,ProjectHelper projectHelper)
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
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _searchAndReplacePage.ClickLibraryLink();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/audit-trail");
      _searchAndReplacePage.ClickContentSourcesDropdownArrow();
      _searchAndReplacePage.SelectContentSource(contentSource);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _assertHelper = assertHelper;
      _projectHelper = projectHelper;
    }
    public void FirstCommonStepsBeforeReplace(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _searchAndReplacePage.ClickLibraryLink();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/audit-trail");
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
    public void NavigateToAuditTrailAndSelectAnItemToReplace(int itemToReplaceindex)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
    }
    public void SearchReplaceWithCustomItemInAuditTrail(int itemToReplaceindex, int lineItemRowIndex=0,bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SelectCustomItem(lineItemRowIndex);
      ClickOnReplaceItemButton();
    }
    public void SearchReplaceWithTradeServiceItemInAuditTrail(int itemToReplaceindex,Content.Content item, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectTradeServiceItem(item);
      ClickOnReplaceItemButton();
    }
    public void SearchReplaceWithItemLibraryItemInAuditTrail(int itemToReplaceindex, ItemLibrary.ItemLibrary item, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectItemLibraryItem(item);
      ClickOnReplaceItemButton();
    }
    public void SearchAndSelectTradeServiceItem(Content.Content item)
    {
      FirstCommonStepsBeforeReplace(item.Source);
      _searchAndReplacePage.EnterDataInContentSourceSearchTextbox(item.CatalogNumber);
      _searchAndReplacePage.ClickSearchButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRowTradeService();
    }
    public void SearchAndSelectItemLibraryItem(ItemLibrary.ItemLibrary item)
    {
      FirstCommonStepsBeforeReplace(item.Source);
      _searchAndReplacePage.ClickFirstItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
    }
    public void ClickOnReplaceItemButton()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    public void NavigateToAuditTrailAndSelectAnItemToReplace(int itemToReplaceindex)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
    }
    public void SearchReplaceWithTradeServiceItemInAuditTrail(int itemToReplaceindex, Content.Content item, bool shouldReplaceMultipleInstance = false)
    {
      NavigateToAuditTrailAndSelectAnItemToReplace(itemToReplaceindex);
      CheckSingleOrMultipleInstance(shouldReplaceMultipleInstance);
      SearchAndSelectTradeServiceItem(item);
      ClickOnReplaceItemButton();
    }
    public void SearchAndSelectTradeServiceItem(Content.Content item)
    {
      FirstCommonStepsBeforeReplace(item.Source);
      _searchAndReplacePage.EnterDataInContentSourceSearchTextbox(item.CatalogNumber);
      _searchAndReplacePage.ClickSearchButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRowTradeService();
    }
    public void CheckSingleOrMultipleInstance(bool shouldReplaceMultipleInstance)
    {
      if (shouldReplaceMultipleInstance)
      {
        _searchAndReplacePage.ClickReplaceMultipleInstanceCheckBox();
      }
    }
    public void VerifyMultipleRowsAfterReplaceInTheAuditGrid(string region, List<CustomItemsData> customItemsDataList)
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      for (int index = 0; index < customItemsDataList.Count; index++)
      {
        _assertHelper.AssertHelper_AuditTrailGrid(region, customItemsDataList[index], index);
      }
      _projectHelper.DeleteAllProjects();
    }
    public void SelectCustomItem(int lineItemRowindex)
    {
      _searchAndReplacePage.ClickCustomItemsLink();
      _searchAndReplacePage.WaitForCatalogNumberHeaderToBeVisible();
      _searchAndReplacePage.ClickOnLineItem(lineItemRowindex);
    }
    public void CheckSingleOrMultipleInstance(bool shouldReplaceMultipleInstance)
    {
      if (shouldReplaceMultipleInstance)
      {
        _searchAndReplacePage.ClickReplaceMultipleInstanceCheckBox();
      }
    }
    public void VerifyAfterReplaceInTheAuditGrid(string region, CustomItemsData customItemData, int lineItemRowindex)
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(region, customItemData, lineItemRowindex);
      _projectHelper.DeleteAllProjects();
    }
    public void VerifyMultipleRowsAfterReplaceInTheAuditGrid(string region, List<CustomItemsData> customItemsDataList)
    {
      _searchAndReplacePage.WaitForReplaceItemButtontoBeInvisible();
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      for (int index = 0; index < customItemsDataList.Count; index++)
      {
        _assertHelper.AssertHelper_AuditTrailGrid(region, customItemsDataList[index], index);
      }
      _projectHelper.DeleteAllProjects();
    }

    /* *************************************************************************************************************************
    The below methods will be refactored/removed as part of this task https://jira.trimble.tools/browse/HON-22969 in next sprint
    Please don't make any changes to this file
    **************************************************************************************************************************** */
    public void ReplaceItemInTheAuditGrid(int itemToReplaceindex, int lineItemRowindex, bool shouldReplaceMultipleInstance = false)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
      if (shouldReplaceMultipleInstance)
      {
        _searchAndReplacePage.ClickReplaceMultipleInstanceCheckBox();
      }
      _searchAndReplacePage.ClickOnCustomItemsTab();
      _searchAndReplacePage.ClickOnLineItem(lineItemRowindex);
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    /* ************************************************************************
    The below methods will be removed after refactoring in the upcoming task
    *************************************************************************** */
    public void ReplaceItemInTheAuditGrid(int itemToReplaceindex, int lineItemRowindex, bool shouldReplaceMultipleInstance = false)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.SelectAnItemToReplace(itemToReplaceindex);
      if (shouldReplaceMultipleInstance)
      {
        _searchAndReplacePage.ClickReplaceMultipleInstanceCheckBox();
      }
      _searchAndReplacePage.ClickOnCustomItemsTab();
      _searchAndReplacePage.ClickOnLineItem(lineItemRowindex);
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    public void ChooseToReplaceWithItemLibrary(string contentSource)
    {
      FirstCommonStepsBeforeReplace(contentSource);
      _searchAndReplacePage.ClickFirstItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
      ClickOnReplaceItemButton();
    }
    public void ChooseToReplaceWithSecondItemLibrary(string contentSource)
    {
      FirstCommonStepsBeforeReplace(contentSource);
      _searchAndReplacePage.ClickSecondItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
      ClickOnReplaceItemButton();
    }
    public void ChooseToReplaceWithTradeService(string contentSource, string catalogNumber)
    {
      FirstCommonStepsBeforeReplace(contentSource);
      _searchAndReplacePage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _searchAndReplacePage.ClickSearchButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRowTradeService();
      ClickOnReplaceItemButton();
    }
  }
}
