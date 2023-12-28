using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.navigation.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class SearchSteps
  {
    private static List<BOMCreation> _bOMCreationDataAll;
    private static List<BOMResults> _bOMResultsDataAll;
    private BOMDetailPage _bomdetailPage;
    private BOMCreation _bOMFieldsAccubidClassic;
    private BOMHelper _bOMHelper;
    private BOMResults _bOMResultsExistingBOM;
    private BOMResults _bOMResultsNewBOM;
    private NavigationPanelPage _navigationPanelPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private SearchFields _searchFields;
    private SearchPage _searchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public SearchSteps(BOMHelper bOMHelper, ProjectHelper projectHelper, BOMDetailPage bomdetailPage, NavigationPanelPage navigationPanelPage,
                    ScenarioContext scenarioContext, WebDriverManager webDriverManager, WaitHelper waitHelper, SearchPage searchPage, Spinners spinner)
    {
      _bOMHelper = bOMHelper;
      _projectHelper = projectHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _bOMResultsDataAll = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOM Data/BOMResults.json"));
      _bOMCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOM Data/BOMCreation.json"));
      _bOMFieldsAccubidClassic = _bOMCreationDataAll[0];
      _bOMResultsExistingBOM = _bOMResultsDataAll[1];
      _bOMResultsNewBOM = _bOMResultsDataAll[2];
      _bomdetailPage = bomdetailPage;
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
      _searchPage = searchPage;
      _searchFields = JsonConvert.DeserializeObject<List<SearchFields>>(File.ReadAllText(@"TestData/Search Data/SearchData.json"))[0];
      _spinner = spinner;
      _navigationPanelPage = navigationPanelPage;
    }

    [Then(@"the BOM is created using selected items")]
    public void ThenTheBOMIsCreatedUsingSelectedItems()
    {
      Assert.Equal(_bOMResultsNewBOM.ExpectedNumberOfItems, _bomdetailPage.ReturnItemCount());
      //Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomdetailPage.ReturnBOMName());
      //Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomdetailPage.ReturnProjectName());
      Assert.Equal(_bOMResultsNewBOM.ExpectedManufacturer, _bomdetailPage.ReturnManufacturerName(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedCatalogNumber, _bomdetailPage.ReturnCatalogNumber(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedDescription, _bomdetailPage.ReturnItemDescription());
      Assert.Equal(_bOMResultsNewBOM.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMResultsNewBOM.ExpectedOrderedQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal(_bOMResultsNewBOM.ExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity());
    }

    [Then(@"the BOM is updated with selected items")]
    public void ThenTheBOMIsUpdatedWithSelectedItms()
    {
      Assert.Equal(_bOMResultsExistingBOM.ExpectedNumberOfItems, _bomdetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomdetailPage.ReturnBOMName());
      _bomdetailPage.ClickBreadcrumbDropdown();
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomdetailPage.ReturnProjectName());
      Assert.Equal(_bOMResultsExistingBOM.ExpectedManufacturer, _bomdetailPage.ReturnManufacturerName(4));
      Assert.Equal(_bOMResultsExistingBOM.ExpectedCatalogNumber, _bomdetailPage.ReturnCatalogNumber(4));
      Assert.Equal(_bOMResultsExistingBOM.ExpectedDescription, _bomdetailPage.ReturnItemDescription());
    }

    [When(@"the user adds items to a new BOM")]
    public void WhenTheUserAddsItemsToANewBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _navigationPanelPage.ClickSearchLink();
      _searchPage.WaitUntilSearchButtonIsVisible();
      _searchPage.EnterSearchData(_searchFields.SearchInput);
      _searchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchPage.ClickGridCheckBox(1);
      _searchPage.ClickAddItemButton();
      _searchPage.WaitUntilProjectsDropDownBoxIsVisible();
      _searchPage.EnterProject(_scenarioContext.ScenarioInfo.Title);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchPage.EnterBOM(_searchFields.NewBOMName, _searchFields.NewBOMDescription);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
    }

    [When(@"the user adds items to an existing BOM")]
    public void WhenTheUserAddsItemsToAnExistingBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic);
      //_waitHelper.PowerNap("medium");
      //_waitHelper.PowerNap("large");
      //_waitHelper.PowerNap("large");
      //_waitHelper.PowerNap("large");
      _bomdetailPage.ClickAddNewItemsButton();
      _searchPage.WaitUntilSearchButtonIsVisible();
      _searchPage.EnterSearchData(_searchFields.SearchInput);
      _searchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchPage.ClickGridCheckBox(1);
      _searchPage.ClickAddItemButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _searchPage.WaitUntilToastSuccessAddItemIsInvisible();
      _bomdetailPage.WaitUntilGetPricesButtonVisible();
    }
  }
}
