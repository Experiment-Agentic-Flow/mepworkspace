using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.Library.TradeService
{
  public class TakeoffTradeServiceHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public TakeoffTradeServiceHelper(
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void SearchForContent(string contentSource, string catalogNumber)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToSelectContentSourceFromLibrary(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void SearchContent(EstimateLineItemData contentRegion, string scenarioRegionIndustry, bool searchAssembly = false)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();

      _contentSearchPage.SelectContentSource(contentRegion.Source);

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.SearchString);
          break;

        case "USElec":
        case "CAElec":
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(searchAssembly ? contentRegion.AssemblyDescription : contentRegion.SearchString);
          break;

        case "UKMech":
        case "UKElec":
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.CatalogNumber);
          break;

        default:
          break;
      }

      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void DrilldownForTradeService()
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickRow1Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow2Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow3Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow4Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
