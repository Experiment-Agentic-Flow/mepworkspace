using MEP.automation.core.Pages;
using sxui_e2e.Pages;

namespace sxui_e2e.Helper;

public class SearchHelper
{
  private BOMDetailPage _bomDetailPage;
  private SearchPage _searchPage;
  private Spinners _spinner;

  public SearchHelper(SearchPage searchPage, Spinners spinner, BOMDetailPage bomDetailPage)
  {
    _searchPage = searchPage;
    _spinner = spinner;
    _bomDetailPage = bomDetailPage;
  }

  public void EnterSearch(string data)
  {
    _searchPage.WaitUntilSearchButtonIsVisible();
    _searchPage.EnterSearchData(data);
    _searchPage.ClickSearchButton();
    _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    _searchPage.ClickGridCheckBox(1);
    _searchPage.ClickAddItemButton();
  }

  public void WaitForBOMDetailPageToLoad()
  {
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _searchPage.WaitUntilToastSuccessAddItemIsVisible();
    _searchPage.WaitUntilToastSuccessAddItemIsInvisible();
    _bomDetailPage.WaitUntilManufacturerVisible();
    _bomDetailPage.WaitUntilCheckBoxClickable();
    _bomDetailPage.ClickCheckboxSelectAll();
    _bomDetailPage.WaitUntilCheckboxChecked();
    _bomDetailPage.WaitUntilGetPricesButtonClickable();
  }
}
