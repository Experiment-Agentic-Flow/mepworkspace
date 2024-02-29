using System.Collections.Generic;
using System.IO;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Helper;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.ProjectData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class BOMSteps
  {
    private static List<BOMCreation> _bOMCreationDataAll;
    private static List<BOMResults> _bOMResults;
    private BOMDetailPage _bOMDetailPage;
    private BOMCreation _bOMFieldAccubidAnywhere;
    private BOMCreation _bOMFieldsAccubidClassic;
    private BOMCreation _bOMFieldsAccubidClassic500;
    private BOMCreation _bOMFieldsAutobid;
    private BOMCreation _bOMFieldsContractMaster;
    private BOMCreation _bOMFieldsExcelEstimateTemplate;
    private BOMCreation _bOMFieldsExcelModelTemplate;
    private BOMCreation _bOMFieldsSysqueFabrication;
    private BomHelper _bOMHelper;
    private BOMListPage _bOMListPage;
    private BOMResults _bOMResults500Items;
    private BOMResults _bOMResultsAccubidAnywhere;
    private BOMResults _bOMResultsAccubidClassic;
    private BOMResults _bOMResultsAddItem;
    private BOMResults _bOMResultsAutoBid;
    private BOMResults _bOMResultsContractMaster;
    private BOMResults _bOMResultsDeleteBomItem;
    private BOMResults _bOMResultsExcelEstimateTemplate;
    private BOMResults _bOMResultsExcelModelTemplate;
    private BOMResults _bOMResultsSysqueFabrication;
    private Messages _messages;
    private PricingHelper _pricingHelper;
    private ProjectDetailsPage _projectDetailPage;
    private ProjectDetailsData _projectDetailsData;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private SearchFields _searchFields;
    private SearchHelper _searchHelper;
    private SetUpTearDownHelper _setUpTearDownHelper;
    private Spinners _spinner;

    public BOMSteps(BomHelper bOMHelper, BOMListPage bOMListPage, PricingHelper pricingHelper, ProjectHelper projectHelper,
      ProjectDetailsPage projectDetailPage, BOMDetailPage bOmDetailPage, ScenarioContext scenarioContext,
      Spinners spinners, SetUpTearDownHelper setUpTearDownHelper, SearchHelper searchHelper, ProjectsPage projectsPage)
    {
      _bOMHelper = bOMHelper;
      _projectHelper = projectHelper;
      _pricingHelper = pricingHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _bOMResults = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"));
      _bOMCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
      _bOMFieldAccubidAnywhere = _bOMCreationDataAll[3];
      _bOMFieldsAccubidClassic = _bOMCreationDataAll[0];
      _bOMFieldsAccubidClassic500 = _bOMCreationDataAll[1];
      _bOMFieldsAutobid = _bOMCreationDataAll[2];
      _bOMFieldsContractMaster = _bOMCreationDataAll[4];
      _bOMFieldsExcelEstimateTemplate = _bOMCreationDataAll[6];
      _bOMFieldsExcelModelTemplate = _bOMCreationDataAll[7];
      _bOMFieldsSysqueFabrication = _bOMCreationDataAll[5];
      _bOMListPage = bOMListPage;
      _bOMDetailPage = bOmDetailPage;
      _bOMResults500Items = _bOMResults[1];
      _bOMResultsAccubidClassic = _bOMResults[0];
      _bOMResultsAccubidAnywhere = _bOMResults[2];
      _bOMResultsAutoBid = _bOMResults[0];
      _bOMResultsContractMaster = _bOMResults[3];
      _bOMResultsExcelEstimateTemplate = _bOMResults[4];
      _bOMResultsExcelModelTemplate = _bOMResults[4];
      _bOMResultsSysqueFabrication = _bOMResults[4];
      _bOMResultsAddItem = _bOMResults[8];
      _bOMResultsDeleteBomItem = _bOMResults[7];
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _scenarioContext = scenarioContext;
      _projectDetailPage = projectDetailPage;
      _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"))[0];
      _spinner = spinners;
      _setUpTearDownHelper = setUpTearDownHelper;
      _searchHelper = searchHelper;
      _projectsPage = projectsPage;
      _searchFields = JsonConvert.DeserializeObject<List<SearchFields>>(File.ReadAllText(@"TestData/SearchData/SearchData.json"))[0];
    }

    [Then(@"the (.*) BOM is created")]
    public void ThenTheBomIsCreated(string bomName)
    {
      switch (bomName)
      {
        case "Accubid Anywhere":
          AssertBom(_bOMResultsAccubidAnywhere);
          break;

        case "Accubid Classic":
          AssertBom(_bOMResultsAccubidClassic);
          break;

        case "Accubid Classic BOM 500 Items":
          AssertBom(_bOMResults500Items);
          break;

        case "Autobid":
          AssertBom(_bOMResultsAutoBid);
          break;

        case "Contract Master":
          AssertBom(_bOMResultsContractMaster);
          break;

        case "Excel Estimate Template":
          AssertBom(_bOMResultsExcelEstimateTemplate);
          break;

        case "Excel Model Template":
          AssertBom(_bOMResultsExcelModelTemplate);
          break;

        case "Sysque/Fabrication":
          AssertBom(_bOMResultsSysqueFabrication);
          break;
      }
      _setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the BOM is created")]
    public void ThenTheBOMIsCreated()
    {
      AssertBom(_bOMResultsAccubidClassic, false);
      _setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the BOM is created with the copied items")]
    public void ThenTheBOMIsCreatedWithTheCopiedItems()
    {
      //assert BOM Detail page for all 3 items
      //delete both BOMs
      //delete all projects
    }

    [Then(@"the BOM is deleted")]
    public void ThenTheBOMIsDeleted()
    {
      Assert.Equal(_messages.NoDataMessage, _bOMListPage.ReturnTextBomListNoDataElement());
      Assert.Equal(_projectDetailsData.NumberOfBomsAfterDelete, _bOMHelper.ValidateProjectHasNoBom());
      Assert.Equal(_messages.NoDataMessage, _projectDetailPage.ReturnTextBomGridContainerNoData());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the BOM is updated with the copied items")]
    public void ThenTheBOMIsUpdatedWithTheCopiedItems()
    {
      //assert BOM Detail page for all 3 items
      //_setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the item is added to the BOM")]
    public void ThenTheItemIsAddedToTheBOM()
    {
      Assert.Equal(_bOMResultsAddItem.ExpectedNumberOfItems, _bOMDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnBOMName());
      _bOMDetailPage.ClickBreadcrumbDropdown();
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnProjectNameFromDropdown());
      Assert.Equal(_bOMResultsAddItem.ExpectedManufacturer, _bOMDetailPage.ReturnManufacturerName(3));
      Assert.Equal(_bOMResultsAddItem.ExpectedCatalogNumber, _bOMDetailPage.ReturnCatalogNumber(3));
      Assert.Equal(_bOMResultsAddItem.ExpectedDescription, _bOMDetailPage.ReturnItemDescription(3));
      Assert.Equal(_bOMResultsAddItem.ExpectedRequiredQuantity, _bOMDetailPage.ReturnRequiredQuantity(3));
      Assert.Equal(_bOMResultsAddItem.ExpectedOrderedQuantity, _bOMDetailPage.ReturnOrderedQuantity(3));
      Assert.Equal(_bOMResultsAddItem.ExpectedOutstandingQuantity, _bOMDetailPage.ReturnOutstandingQuantity(3));
      _setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the item is deleted from the BOM")]
    public void ThenTheItemIsDeletedFromTheBOM()
    {
      Assert.Equal(_bOMResultsDeleteBomItem.ExpectedNumberOfItems, _bOMDetailPage.ReturnItemCount());
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectsPage.ClickProjectsLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    [When(@"the user adds an item to a BOM")]
    public void WhenTheUserAddsAnItemToABOM()
    {
      _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAccubidClassic, _projectFields);
      _bOMDetailPage.ClickAddNewItemsButton();
      _searchHelper.EnterSearch(_searchFields.SearchInput);
      _searchHelper.WaitForBOMDetailPageToLoad();
    }

    [When(@"the user copies items from a BOM to a BOM")]
    public void WhenTheUserCopiesItemsFromABOMToABOM()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
      _bOMDetailPage.ClickCheckbox(1);
      _bOMDetailPage.ClickCheckbox(2);
      _bOMDetailPage.ClickCheckbox(3);
      _bOMDetailPage.ClickKebabMenu();
      _bOMDetailPage.ClickCopyItemsToAnotherBomButton();
      _bOMDetailPage.ClickCopyBomItemsCheckbox();
      _bOMDetailPage.ClickCopyItemsToBOMsButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bOMDetailPage.WaitUntilToastVisible();
      _bOMDetailPage.WaitUntilToastInvisible();
    }

    [When(@"the user copies items from a BOM to a new BOM")]
    public void WhenTheUserCopiesItemsFromABOMToANewBOM()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
      _bOMDetailPage.ClickCheckbox(1);
      _bOMDetailPage.ClickCheckbox(2);
      _bOMDetailPage.ClickCheckbox(3);
      _bOMDetailPage.ClickKebabMenu();
      _bOMDetailPage.ClickCopyItemsToAnotherBomButton();
      _bOMDetailPage.ClickCreateNewTab();
      _bOMDetailPage.EnterBomName($"{_scenarioContext.ScenarioInfo.Title}_new");
      _bOMDetailPage.EnterDescription("This is a description that I need to store somewhere else");
      // Enter Project name
      _bOMDetailPage.ClickCreateBOMButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bOMDetailPage.WaitUntilToastVisible();
      _bOMDetailPage.WaitUntilToastInvisible();
    }

    [When(@"the user creates a BOM from the BOM List page")]
    public void WhenTheUserCreatesABOMFromTheBOMListPage()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.ClickMyBOMsLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic, true);
      _bOMDetailPage.WaitUntilCheckBoxClickable();
      _bOMDetailPage.ClickCheckbox();
      _bOMDetailPage.WaitUntilCheckboxChecked();
      _bOMDetailPage.WaitUntilGetPricesButtonClickable();
    }

    [When(@"the user creates an (.*) BOM")]
    public void WhenTheUserCreatesANewBom(string bomName)
    {
      switch (bomName)
      {
        case "Accubid Anywhere":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldAccubidAnywhere, _projectFields);
          break;

        case "Accubid Classic":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAccubidClassic, _projectFields);
          break;

        case "Accubid Classic BOM 500 Items":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAccubidClassic500, _projectFields);
          break;

        case "Autobid":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAutobid, _projectFields);
          break;

        case "Contract Master":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsContractMaster, _projectFields);
          break;

        case "Excel Estimate Template":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsExcelEstimateTemplate, _projectFields);
          break;

        case "Excel Model Template":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsExcelModelTemplate, _projectFields);
          break;

        case "Sysque/Fabrication":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsSysqueFabrication, _projectFields);
          break;
      }
    }

    [When(@"the user deletes a BOM by selecting all items")]
    public void WhenTheUserDeletesABOMBySelectingAllItems()
    {
      _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAccubidClassic, _projectFields);
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
    }

    [When(@"the user deletes a BOM from a project")]
    public void WhenTheUserDeletesABOMFromAProject()
    {
      _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAccubidClassic, _projectFields);
      _bOMHelper.DeleteBOMFromProject(_scenarioContext.ScenarioInfo.Title);
    }

    [When(@"the user deletes an item from a BOM")]
    public void WhenTheUserDeletesAnItemFromABOM()
    {
      _setUpTearDownHelper.SetupProjectBOMAndValidation(_bOMFieldsAccubidClassic, _projectFields);
      _bOMHelper.DeleteFirstItemFromBOM();
    }

    private void AssertBom(BOMResults bomResults, bool checkProjectName = true)
    {
      Assert.Equal(bomResults.ExpectedNumberOfItems, _bOMDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnBOMName());
      if (checkProjectName) Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnProjectName());
      Assert.Equal(bomResults.ExpectedManufacturer, _bOMDetailPage.ReturnManufacturerName(0));
      Assert.Equal(bomResults.ExpectedCatalogNumber, _bOMDetailPage.ReturnCatalogNumber(0));
      Assert.Equal(bomResults.ExpectedDescription, _bOMDetailPage.ReturnItemDescription(0));
      Assert.Equal(bomResults.ExpectedRequiredQuantity, _bOMDetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(bomResults.ExpectedOrderedQuantity, _bOMDetailPage.ReturnOrderedQuantity(0));
      Assert.Equal(bomResults.ExpectedOutstandingQuantity, _bOMDetailPage.ReturnOutstandingQuantity(0));
    }
  }
}
