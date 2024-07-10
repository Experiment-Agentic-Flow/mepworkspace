using System.Collections.Generic;
using System.IO;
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
    private BOMDetailPage _bomDetailPage;
    private BOMCreation _bOMFieldsAccubidClassic;
    private BomHelper _bOMHelper;
    private BOMResults _bOMResultsExistingBOM;
    private BOMResults _bOMResultsNewBOM;
    private NavigationPanelPage _navigationPanelPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private SearchFields _searchFields;
    private SearchHelper _searchHelper;
    private SearchPage _searchPage;
    private Spinners _spinner;
    private SetUpTearDownHelper _tearDownHelper;

    public SearchSteps(BomHelper bOMHelper, ProjectHelper projectHelper, BOMDetailPage bomdetailPage, NavigationPanelPage navigationPanelPage,
                    ScenarioContext scenarioContext, SearchPage searchPage, Spinners spinner, SearchHelper searchHelper, SetUpTearDownHelper tearDownHelper)
    {
      _bOMHelper = bOMHelper;
      _projectHelper = projectHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _bOMResultsDataAll = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"));
      _bOMCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
      _bOMFieldsAccubidClassic = _bOMCreationDataAll[0];
      _bOMResultsExistingBOM = _bOMResultsDataAll[5];
      _bOMResultsNewBOM = _bOMResultsDataAll[6];
      _bomDetailPage = bomdetailPage;
      _scenarioContext = scenarioContext;
      _searchPage = searchPage;
      _searchFields = JsonConvert.DeserializeObject<List<SearchFields>>(File.ReadAllText(@"TestData/SearchData/SearchData.json"))[0];
      _spinner = spinner;
      _navigationPanelPage = navigationPanelPage;
      _searchHelper = searchHelper;
      _tearDownHelper = tearDownHelper;
    }

    [Then(@"the BOM is created using selected items")]
    public void ThenTheBOMIsCreatedUsingSelectedItems()
    {
      Assert.Equal(_bOMResultsNewBOM.ExpectedNumberOfItems, _bomDetailPage.ReturnItemCount());
      Assert.Equal(_bOMResultsNewBOM.ExpectedManufacturer, _bomDetailPage.ReturnManufacturerName(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedCatalogNumber, _bomDetailPage.ReturnCatalogNumber(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedDescription, _bomDetailPage.ReturnItemDescription(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedRequiredQuantity, _bomDetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedOrderedQuantity, _bomDetailPage.ReturnOrderedQuantity(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedOutstandingQuantity, _bomDetailPage.ReturnOutstandingQuantity(0));
      _tearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the BOM is updated with selected items")]
    public void ThenTheBOMIsUpdatedWithSelectedItms()
    {
      Assert.Equal(_bOMResultsExistingBOM.ExpectedNumberOfItems, _bomDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnBOMName());
      Assert.Equal(_bOMResultsExistingBOM.ExpectedManufacturer, _bomDetailPage.ReturnManufacturerName(0));
      Assert.Equal(_bOMResultsExistingBOM.ExpectedCatalogNumber, _bomDetailPage.ReturnCatalogNumber(0));
      Assert.Equal(_bOMResultsExistingBOM.ExpectedDescription, _bomDetailPage.ReturnItemDescription(0));
      Assert.Equal(_bOMResultsNewBOM.ExpectedManufacturer, _bomDetailPage.ReturnManufacturerName(3));
      Assert.Equal(_bOMResultsNewBOM.ExpectedCatalogNumber, _bomDetailPage.ReturnCatalogNumber(3));
      Assert.Equal(_bOMResultsNewBOM.ExpectedDescription, _bomDetailPage.ReturnItemDescription(3));
      _tearDownHelper.DeleteBomDeleteAllProjects();
    }

    [When(@"the user adds items to a new BOM")]
    public void WhenTheUserAddsItemsToANewBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _navigationPanelPage.ClickSearchLink();
      _searchHelper.EnterSearchAndAddItem(_searchFields.SearchInput);
      _searchPage.WaitUntilProjectsDropDownBoxIsVisible();
      _searchPage.EnterProject(_scenarioContext.ScenarioInfo.Title);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchPage.ClickBomDropdown();
      _searchPage.ClickAddNewBOMButton();
      _searchPage.WaitUntilAddNewBOMPopupIsVisible();
      _searchPage.EnterNewBomName(_searchFields.NewBOMName);
      _searchPage.EnterNewBomDescription(_searchFields.NewBOMDescription);
      _searchPage.WaitUntilAddNewBomAddButtonClickable();
      _searchPage.ClickAddNewBOMAddButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchHelper.WaitForBOMDetailPageToLoad();
    }

    [When(@"the user adds items to an existing BOM")]
    public void WhenTheUserAddsItemsToAnExistingBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic);
      _navigationPanelPage.ClickSearchLink();
      _searchHelper.EnterSearchAndAddItem(_searchFields.SearchInput);
      _searchPage.WaitUntilProjectsDropDownBoxIsVisible();
      _searchPage.EnterProject(_scenarioContext.ScenarioInfo.Title);
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _searchPage.ClickBomDropdown();
      _searchPage.EnterBomName(_scenarioContext.ScenarioInfo.Title);
      _searchHelper.SelectProjectAndBOM(_scenarioContext.ScenarioInfo.Title);
      _searchPage.ClickModalAddButton();
      _searchHelper.WaitForBOMDetailPageToLoad();
    }
  }
}
