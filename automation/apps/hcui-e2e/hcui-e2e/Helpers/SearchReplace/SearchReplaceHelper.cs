using hcui_e2e.Pages.ContentSearch;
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

    public void SearchForReplaceItemLibrary(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _searchAndReplacePage.ClickLibraryLink();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/audit-trail");
      _searchAndReplacePage.ClickContentSourcesDropdownArrow();
      _searchAndReplacePage.SelectContentSource(contentSource);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstItemListName();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRow();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void SearchForReplaceTradeService(string contentSource, string catalogNumber)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _searchAndReplacePage.ClickLibraryLink();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/audit-trail");
      _searchAndReplacePage.ClickContentSourcesDropdownArrow();
      _searchAndReplacePage.SelectContentSource(contentSource);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _searchAndReplacePage.ClickSearchButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickFirstDataRowTradeService();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _searchAndReplacePage.ClickReplaceItemButton();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
