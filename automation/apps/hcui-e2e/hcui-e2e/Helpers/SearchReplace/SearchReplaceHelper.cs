using hcui_e2e.Pages.SearchAndReplace;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.SearchReplace
{
  public class SearchReplaceHelper
  {
    private SearchAndReplacePage _searchAndReplacePage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;

    public SearchReplaceHelper(SearchAndReplacePage searchAndReplacePage, Spinners spinners, WaitHelper waitHelper)
    {
      _searchAndReplacePage = searchAndReplacePage;
      _spinners = spinners;
      _waitHelper = waitHelper;
    }

    public void ChooseToReplaceWithItemLibrary(string contentSource)
    {
      FirstCommonStepsBeforeReplace(contentSource);
      _searchAndReplacePage.ClickFirstItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
      CommonStepsToReplace();
    }

    public void ChooseToReplaceWithSecondItemLibrary(string contentSource)
    {
      FirstCommonStepsBeforeReplace(contentSource);
      _searchAndReplacePage.ClickSecondItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
      CommonStepsToReplace();
    }

    public void ChooseToReplaceWithTradeService(string contentSource, string catalogNumber)
    {
      FirstCommonStepsBeforeReplace(contentSource);
      _searchAndReplacePage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _searchAndReplacePage.ClickSearchButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRowTradeService();
      CommonStepsToReplace();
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

    public void CommonStepsToReplace()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
