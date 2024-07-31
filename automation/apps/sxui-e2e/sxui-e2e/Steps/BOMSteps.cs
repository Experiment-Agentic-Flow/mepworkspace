using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.BOMData;
using sxui_e2e.TestData.ProjectData;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class BOMSteps : BaseSteps
  {
    public static List<BomLine> _bomLines;
    private static List<BOMCreation> _bomCreationDataAll;
    private static List<BOMResults> _bomResultsDataAll;
    private BOMDetailPage _bomDetailPage;
    private BOMCreation _bomFieldAccubidAnywhere;
    private BOMCreation _bomFieldsAccubidClassic;
    private BOMCreation _bomFieldsAccubidClassic500;
    private BOMCreation _bomFieldsAutobid;
    private BOMCreation _bomFieldsContractMaster;
    private BOMCreation _bomFieldsExcelEstimateTemplate;
    private BOMCreation _bomFieldsExcelModelTemplate;
    private BOMCreation _bomFieldsSysqueFabrication;
    private BomHelper _bomHelper;
    private BomLine _bomLine;
    private BOMListPage _bomListPage;
    private BOMResults _bomResults500Items;
    private BOMResults _bomResultsAccubidAnywhere;
    private BOMResults _bomResultsAccubidClassic;
    private BOMResults _bomResultsAddItem;
    private BOMResults _bomResultsAutoBid;
    private BOMResults _bomResultsCombineBoms;
    private BOMResults _bomResultsContractMaster;
    private BOMResults _bomResultsDeleteBomItem;
    private BOMResults _bomResultsExcelEstimateTemplate;
    private BOMResults _bomResultsExcelModelTemplate;
    private BOMResults _bomResultsSysqueFabrication;
    private BOMCreation _bomSecondCreation;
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
    private WaitHelper _waitHelper;

    public BOMSteps(BomHelper bOMHelper, BOMListPage bOMListPage, PricingHelper pricingHelper, ProjectHelper projectHelper,
            ProjectDetailsPage projectDetailPage, BOMDetailPage bOmDetailPage, ScenarioContext scenarioContext,
            SetUpTearDownHelper setUpTearDownHelper, SearchHelper searchHelper, ProjectsPage projectsPage, BomLine bomLine,
            WaitHelper waithelper, WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _bomHelper = bOMHelper;
      _projectHelper = projectHelper;
      _pricingHelper = pricingHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _bomResultsDataAll = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"));
      _bomCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"))[0];
      _searchFields = JsonConvert.DeserializeObject<List<SearchFields>>(File.ReadAllText(@"TestData/SearchData/SearchData.json"))[0];
      _bomFieldAccubidAnywhere = _bomCreationDataAll[3];
      _bomFieldsAccubidClassic = _bomCreationDataAll[0];
      _bomFieldsAccubidClassic500 = _bomCreationDataAll[1];
      _bomFieldsAutobid = _bomCreationDataAll[2];
      _bomFieldsContractMaster = _bomCreationDataAll[4];
      _bomFieldsExcelEstimateTemplate = _bomCreationDataAll[6];
      _bomFieldsExcelModelTemplate = _bomCreationDataAll[7];
      _bomFieldsSysqueFabrication = _bomCreationDataAll[5];
      _bomSecondCreation = _bomCreationDataAll[8];
      _bomListPage = bOMListPage;
      _bomDetailPage = bOmDetailPage;
      _bomResults500Items = _bomResultsDataAll[1];
      _bomResultsAccubidClassic = _bomResultsDataAll[0];
      _bomResultsAccubidAnywhere = _bomResultsDataAll[2];
      _bomResultsAutoBid = _bomResultsDataAll[0];
      _bomResultsContractMaster = _bomResultsDataAll[3];
      _bomResultsExcelEstimateTemplate = _bomResultsDataAll[10];
      _bomResultsExcelModelTemplate = _bomResultsDataAll[10];
      _bomResultsSysqueFabrication = _bomResultsDataAll[4];
      _bomResultsAddItem = _bomResultsDataAll[8];
      _bomResultsDeleteBomItem = _bomResultsDataAll[7];
      _bomResultsCombineBoms = _bomResultsDataAll[9];
      _scenarioContext = scenarioContext;
      _projectDetailPage = projectDetailPage;
      _setUpTearDownHelper = setUpTearDownHelper;
      _searchHelper = searchHelper;
      _projectsPage = projectsPage;
      _bomLine = bomLine;
      _bomLines = new List<BomLine>();
      _waitHelper = waithelper;
    }

    [Then(@"the (.*) BOM is created")]
    public void ThenTheBomIsCreated(string bomName)
    {
      switch (bomName)
      {
        case "Accubid Anywhere":
          AssertBom(_bomResultsAccubidAnywhere);
          break;

        case "Accubid Classic":
          AssertBom(_bomResultsAccubidClassic);
          break;

        case "Accubid Classic BOM 500 Items":
          AssertBom(_bomResults500Items);
          break;

        case "Autobid":
          AssertBom(_bomResultsAutoBid);
          break;

        case "Contract Master":
          AssertBom(_bomResultsContractMaster);
          break;

        case "Excel Estimate Template":
          AssertBom(_bomResultsExcelEstimateTemplate);
          break;

        case "Excel Model Template":
          AssertBom(_bomResultsExcelModelTemplate);
          break;

        case "Sysque/Fabrication":
          AssertBom(_bomResultsSysqueFabrication);
          break;
      }
      _setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the BOM is created")]
    public void ThenTheBOMIsCreated()
    {
      AssertBom(_bomResultsAccubidClassic, false);
      _setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the BOM is created with the copied items")]
    public void ThenTheBOMIsCreatedWithTheCopiedItems()
    {
      Assert.Equal(($"{_scenarioContext.ScenarioInfo.Title}_new"), _bomDetailPage.ReturnNewBOMName());
      AssertCopiedBomsAndTearDown();
    }

    [Then(@"the BOM is deleted")]
    public void ThenTheBOMIsDeleted()
    {
      Assert.Equal(_messages.NoDataMessage, _bomListPage.ReturnTextBomListNoDataElement());
      Assert.Equal(_projectDetailsData.NumberOfBomsAfterDelete, _bomHelper.ValidateProjectHasNoBom());
      Assert.Equal(_messages.NoDataMessage, _projectDetailPage.ReturnTextBomGridContainerNoData());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the BOM is updated with the copied items")]
    public void ThenTheBOMIsUpdatedWithTheCopiedItems()
    {
      AssertCopiedBomsAndTearDown();
    }

    [Then(@"the BOMs are combined into one BOM")]
    public void ThenTheBOMsAreCombinedIntoOneBOM()
    {
      Assert.Equal(_bomResultsCombineBoms.ExpectedNumberOfItems, _bomDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnProjectName());
      Assert.Equal((_scenarioContext.ScenarioInfo.Title + "_combined"), _bomDetailPage.ReturnBOMName());
      _bomHelper.DeleteBomByDeleteAllBomItems();
      _waitHelper.PowerNap("xlarge");
      _bomHelper.DeleteBomFromBomList();
      _waitHelper.PowerNap("xlarge");
      _bomHelper.DeleteBomFromBomList();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the item is added to the BOM")]
    public void ThenTheItemIsAddedToTheBOM()
    {
      Assert.Equal(_bomResultsAddItem.ExpectedNumberOfItems, _bomDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnBOMName());
      _bomDetailPage.ClickBreadcrumbDropdown();
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnProjectNameFromDropdown());
      Assert.Equal(_bomResultsAddItem.ExpectedManufacturer, _bomDetailPage.ReturnManufacturerName(1), ignoreCase: true);
      Assert.Equal(_bomResultsAddItem.ExpectedCatalogNumber, _bomDetailPage.ReturnCatalogNumber(1), ignoreCase: true);
      Assert.Equal(_bomResultsAddItem.ExpectedDescription, _bomDetailPage.ReturnItemDescription(1), ignoreCase: true);
      Assert.Equal(_bomResultsAddItem.ExpectedRequiredQuantity, _bomDetailPage.ReturnRequiredQuantity(1));
      Assert.Equal(_bomResultsAddItem.ExpectedOrderedQuantity, _bomDetailPage.ReturnOrderedQuantity(1));
      Assert.Equal(_bomResultsAddItem.ExpectedOutstandingQuantity, _bomDetailPage.ReturnOutstandingQuantity(1));
      _setUpTearDownHelper.DeleteBomDeleteAllProjects();
    }

    [Then(@"the item is deleted from the BOM")]
    public void ThenTheItemIsDeletedFromTheBOM()
    {
      Assert.Equal(_bomResultsDeleteBomItem.ExpectedNumberOfItems, _bomDetailPage.ReturnItemCount());
      _bomHelper.DeleteBomByDeleteAllBomItems();
      _projectsPage.ClickProjectsLink();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      _bomHelper.InitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    [When(@"the user adds an item to a BOM")]
    public void WhenTheUserAddsAnItemToABOM()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      _bomDetailPage.ClickAddNewItemsButton();
      _searchHelper.EnterSearchAndAddItem(_searchFields.SearchInput);
      _searchHelper.WaitForBOMDetailPageToLoad();
    }

    [When(@"the user combines two BOMs")]
    public void WhenTheUserCombinesTwoBOMs()
    {
      _setUpTearDownHelper.SetupProjectAndTwoBoms(_bomFieldsAccubidClassic, _bomSecondCreation, _projectFields);
      _bomDetailPage.ClickBreadcrumbProjectName();
      _projectDetailPage.ClickShowAllBomsButton();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _bomListPage.ClickCheckbox();
      _bomListPage.ClickMoreActionsButton();
      _bomListPage.ClickCombineBOMsMenuButton();
      _bomListPage.WaitUntilTextIsPresentCombineBomsModal();
      _bomListPage.EnterCombinedBomName((_scenarioContext.ScenarioInfo.Title + "_combined"));
      _bomListPage.EnterCombinedBomDescription(_bomFieldsAccubidClassic.Description);
      _bomListPage.ClickCombineBOMsButton();
      Spinners.WaitForTinyBlueSpinnerToBeInvisible();
      WaitForToast();
      _bomHelper.SelectAllItemsInBOM();
    }

    [When(@"the user copies items from a BOM to a BOM")]
    public void WhenTheUserCopiesItemsFromABOMToABOM()
    {
      _setUpTearDownHelper.SetupProjectAndTwoBoms(_bomFieldsAccubidClassic, _bomSecondCreation, _projectFields);
      SelectItemsOpenCopyBOMItemsModal();
      _bomDetailPage.EnterBOMNameSearch(_scenarioContext.ScenarioInfo.Title);
      _waitHelper.PowerNap("large");
      _bomDetailPage.ClickCopyBomItemsCheckbox();
      _bomDetailPage.ClickCopyItemsToBOMsButton();
      WaitForToast();
      _bomDetailPage.ClickBreadcrumbProjectName();
      _projectDetailPage.ClickBomName();
      _bomHelper.SelectAllItemsInBOM();
    }

    [When(@"the user copies items from a BOM to a new BOM")]
    public void WhenTheUserCopiesItemsFromABOMToANewBOM()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      SelectItemsOpenCopyBOMItemsModal();
      _bomDetailPage.ClickCreateNewTab();
      _bomDetailPage.EnterBomName($"{_scenarioContext.ScenarioInfo.Title}_new");
      _bomDetailPage.EnterDescription(_bomFieldsAccubidClassic.Description);
      _bomDetailPage.EnterAssignToProject(_scenarioContext.ScenarioInfo.Title);
      _bomDetailPage.ClickCreateBOMButton();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      WaitForToast();
      _bomHelper.SelectAllItemsInBOM();
    }

    [When(@"the user creates a BOM from the BOM List page")]
    public void WhenTheUserCreatesABOMFromTheBOMListPage()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bomHelper.ClickMyBOMsLink();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
      _bomHelper.CreateBOM(_bomFieldsAccubidClassic, true);
      _bomDetailPage.WaitUntilCheckBoxClickable();
      _bomDetailPage.ClickCheckbox();
      _bomDetailPage.WaitUntilCheckboxChecked();
      _bomDetailPage.WaitUntilGetPricesButtonClickable();
    }

    [When(@"the user creates an (.*) BOM")]
    public void WhenTheUserCreatesANewBom(string bomName)
    {
      switch (bomName)
      {
        case "Accubid Anywhere":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldAccubidAnywhere, _projectFields);
          break;

        case "Accubid Classic":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsAccubidClassic, _projectFields);
          break;

        case "Accubid Classic BOM 500 Items":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsAccubidClassic500, _projectFields);
          break;

        case "Autobid":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsAutobid, _projectFields);
          break;

        case "Contract Master":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsContractMaster, _projectFields);
          break;

        case "Excel Estimate Template":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsExcelEstimateTemplate, _projectFields);
          break;

        case "Excel Model Template":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsExcelModelTemplate, _projectFields);
          break;

        case "Sysque/Fabrication":
          _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsSysqueFabrication, _projectFields);
          break;
      }
    }

    [When(@"the user deletes a BOM by selecting all items")]
    public void WhenTheUserDeletesABOMBySelectingAllItems()
    {
      _setUpTearDownHelper.SetupProjectBOMAndValidation(_bomFieldsAccubidClassic, _projectFields);
      _bomHelper.DeleteBomByDeleteAllBomItems();
    }

    [When(@"the user deletes a BOM from a project")]
    public void WhenTheUserDeletesABOMFromAProject()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      _bomHelper.DeleteBOMFromProject(_scenarioContext.ScenarioInfo.Title);
    }

    [When(@"the user deletes an item from a BOM")]
    public void WhenTheUserDeletesAnItemFromABOM()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      _bomHelper.DeleteFirstItemFromBOM();
    }

    [When(@"the user picks a digital supplier")]
    public void WhenTheUserPicksADigitalSupplier()
    {
      _setUpTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      _bomHelper.InitiatePricing();
      _pricingHelper.PickSuppliers("digital");
      _pricingHelper.ApplyPickedSuppliers("digital");
    }

    private void AssertBom(BOMResults bomResults, bool checkProjectName = true)
    {
      Assert.Equal(bomResults.ExpectedNumberOfItems, _bomDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnBOMName());
      if (checkProjectName) Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnProjectName());
      Assert.Equal(bomResults.ExpectedManufacturer, _bomDetailPage.ReturnManufacturerName(0));
      Assert.Equal(bomResults.ExpectedCatalogNumber, _bomDetailPage.ReturnCatalogNumber(0));
      Assert.Equal(bomResults.ExpectedDescription, _bomDetailPage.ReturnItemDescription(0));
      Assert.Equal(bomResults.ExpectedRequiredQuantity, _bomDetailPage.ReturnRequiredQuantity(0));
      Assert.Equal(bomResults.ExpectedOrderedQuantity, _bomDetailPage.ReturnOrderedQuantity(0));
      Assert.Equal(bomResults.ExpectedOutstandingQuantity, _bomDetailPage.ReturnOutstandingQuantity(0));
    }

    private void AssertCopiedBomsAndTearDown()
    {
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnProjectName());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomDetailPage.ReturnBOMName());
      foreach (BomLine bomline in _bomLines)
      {
        for (int i = 0; i < 3; i++)
        {
          var actualCatalogNumber = _bomDetailPage.ReturnCatalogNumber(i);
          if (actualCatalogNumber == bomline.CatalogNumber)
          {
            Assert.Equal(bomline.Manufacturer, _bomDetailPage.ReturnManufacturerName(i));
            Assert.Equal(bomline.CatalogNumber, actualCatalogNumber);
            Assert.Equal(bomline.ItemDecscription, _bomDetailPage.ReturnItemDescription(i));
          }
        }
      }

      _setUpTearDownHelper.DeleteBomDeleteCopiedBomDeleteAllProjects();
    }

    private void SelectItemsOpenCopyBOMItemsModal()
    {
      _bomDetailPage.WaitUntilManufacturerVisible();

      for (int i = 1; i < 4; i++)
      {
        _bomDetailPage.ClickCheckbox(i);
        _bomLine.Manufacturer = _bomDetailPage.ReturnManufacturerName((i - 1));
        _bomLine.CatalogNumber = _bomDetailPage.ReturnCatalogNumber((i - 1));
        _bomLine.ItemDecscription = _bomDetailPage.ReturnItemDescription((i - 1));
        _bomLines.Add(_bomLine);
      }

      _bomDetailPage.ClickKebabMenu();
      _bomDetailPage.ClickCopyItemsToAnotherBomButton();
      Spinners.WaitForTinyBlueSpinnerToBeInvisible();
    }

    private void WaitForToast()
    {
      Toast.WaitForToastSuccessToBeVisible();
      Toast.WaitForToastSuccessToBeInvisible();
    }
  }
}
