using MEP.automation.core.Pages;
using sxui_e2e.Pages;

namespace sxui_e2e.Helper;

public class SearchHelper
{
  private BOMDetailPage _bomDetailPage;
  private SearchPage _searchPage;
  private Spinners _spinner;
  private Toast _toast;

  public SearchHelper(SearchPage searchPage, Spinners spinner, BOMDetailPage bomDetailPage, Toast toast)
  {
    _searchPage = searchPage;
    _spinner = spinner;
    _bomDetailPage = bomDetailPage;
    _toast = toast;
  }

  public void EnterSearchAndAddItem(string data)
  {
    _searchPage.WaitUntilSearchButtonIsVisible();
    _searchPage.EnterSearchData(data);
    _searchPage.ClickSearchButton();
    _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    _searchPage.ClickGridCheckBox(1);
    _searchPage.ClickAddItemButton();
  }

  public void SelectProjectAndBOM(string data)
  {
    _searchPage.WaitUntilProjectsDropDownBoxIsVisible();
    _searchPage.EnterProject(data);
    _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    _searchPage.SelectExistingBom(data);
  }

  public void WaitForBOMDetailPageToLoad()
  {
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _toast.WaitForToastSuccessToBeVisible();
    _toast.WaitForToastSuccessToBeInvisible();
    _bomDetailPage.WaitUntilManufacturerVisible();
    _bomDetailPage.WaitUntilCheckBoxClickable();
    _bomDetailPage.ClickCheckbox(0);
    _bomDetailPage.WaitUntilCheckboxChecked();
    _bomDetailPage.WaitUntilGetPricesButtonClickable();
  }
}
