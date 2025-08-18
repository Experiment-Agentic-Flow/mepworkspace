using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;

namespace hcui_e2e.Helpers.Takeoff.Library.TradeService
{
  public class TradeServiceHelper
  {
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public TradeServiceHelper(
       ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper, WebDriverManager webDriverManager
      )
    {
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
    }

    public void CommonStepsToSelectContentSourceFromLibrary(string contentSource, bool clickItemsTab = true)
    {
      if (clickItemsTab && _contentSearchPage.IsItemsTabDisplayed())
      {
        _contentSearchPage.ClickItemsTab();
        _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      }
      else
      {
        _webDriverManager.WebDriver.Navigate().GoToUrl(ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/estimate-takeoff");
        _contentSearchPage.ClickItemsTab();
        _waitHelper.WaitUntilUrlContains("estimate-takeoff");
      }
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void DrilldownForTradeService()
    {
      _contentSearchPage.ClickItemsTab();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff");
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

    public void SearchContent(EstimateLineItemData contentRegion, string scenarioRegionIndustry, bool searchAssembly = false)
    {
      // For SearchContent, we always want to click the library link
      CommonStepsToSelectContentSourceFromLibrary(contentRegion.Source);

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

    public void SearchForContent(string contentSource, string catalogNumber, bool clickLibraryLink = true)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource, clickLibraryLink);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
