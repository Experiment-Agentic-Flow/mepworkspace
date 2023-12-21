using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.pricing.Helper;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Microsoft.VisualStudio.TestPlatform.CommunicationUtilities;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;

namespace sxui_e2e.Steps
{
  [Binding]
  public class BOMSteps
  {
    private static List<BOMCreation> _bOMCreationDataAll;
    private BOMDetailPage _bOMDetailPage;
    private BOMCreation _bOMFieldAccubidAnywhere;
    private BOMCreation _bOMFieldsAccubidClassic;
    private BOMCreation _bOMFieldsAccubidClassic500;
    private BOMCreation _bOMFieldsAutobid;
    private BOMCreation _bOMFieldsContractMaster;
    private BOMCreation _bOMFieldsExcelEstimateTemplate;
    private BOMCreation _bOMFieldsExcelModelTemplate;
    private BOMCreation _bOMFieldsSysqueFabrication;
    private BOMHelper _bOMHelper;
    private BOMListPage _bOMListPage;
    private static List<BOMResults> _bOMResults;
    private BOMResults _bOMResults500Items;
    private BOMResults _bOMResultsAccubidClassic;
    private BOMResults _bOMResultsAccubidAnywhere;
    private BOMResults _bOMResultsAutoBid;
    private BOMResults _bOMResultsContractMaster;
    private BOMResults _bOMResultsExcelEstimateTemplate;
    private BOMResults _bOMResultsExcelModelTemplate;
    private BOMResults _bOMResultsSysqueFabrication;
    private Messages _messages;
    private PricingHelper _pricingHelper;
    private ProjectDetailPage _projectDetailPage;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private int[] xyCoords = { 0, 0, 500, 0 };
    private ITestOutputHelper _output;

    public BOMSteps(BOMHelper bOMHelper, BOMListPage bOMListPage, PricingHelper pricingHelper, ProjectHelper projectHelper,
      ProjectDetailPage projectDetailPage, BOMDetailPage bOmDetailPage, ScenarioContext scenarioContext,
      WebDriverManager webDriverManager, WaitHelper waitHelper, ProjectsPage projectsPage, ITestOutputHelper output)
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
      _messages = JsonConvert.DeserializeObject<List<Messages>>(File.ReadAllText(@"TestData/Messages.json"))[0];
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
      _output = output;
      _projectsPage = projectsPage;
      _projectDetailPage = projectDetailPage;
    }

    [Then(@"the Accubid Anywhere BOM is created")]
    public void ThenTheAccubidAnywhereBomIsCreated()
    {
      AssertBom(_bOMResultsAccubidAnywhere);
    }

    [Then(@"the Accubid Classic BOM is created")]
    public void ThenTheAccubidClassicBomIsCreated()
    {
      AssertBom(_bOMResultsAccubidClassic);
    }

    [Then(@"the Autobid BOM is created")]
    public void ThenTheAutobidBomIsCreated()
    {
      AssertBom(_bOMResultsAutoBid);
    }

    [Then(@"the Contract Master BOM is created")]
    public void ThenTheContractMasterBomIsCreated()
    {
      AssertBom(_bOMResultsContractMaster);
    }

    [Then(@"the Excel Estimate Template BOM is created")]
    public void ThenTheExcelEstimateTemplateBomIsCreated()
    {
      AssertBom(_bOMResultsExcelEstimateTemplate);
    }

    [Then(@"the Excel Model Template BOM is created")]
    public void ThenTheExcelEstimateModelBomIsCreated()
    {
      AssertBom(_bOMResultsExcelModelTemplate);
    }

    [Then(@"the Five Hundred BOM is created")]
    public void ThenTheFiveHundredBomIsCreated()
    {
      AssertBom(_bOMResults500Items);
    }

    [When(@"the user deletes a BOM from a project")]
    public void WhenTheUserDeletesABOMFromAProject()
    {
      SetupBOM(_bOMFieldsAccubidClassic);
      string bomDelete = _bOMHelper.DeleteBOMFromProject(_scenarioContext.ScenarioInfo.Title);
    }

    [Then(@"the BOM is deleted")]
    public void ThenTheNewAccubidClassicBOMIsDeleted()
    {
      Assert.Equal(_messages.NoDataMessage, _bOMListPage.ReturnTextBomListNoDataElement());
      string result = _bOMHelper.ValidateProjectHasNoBom();
      Assert.Equal("0", result);
      string textBomGridContainer = _projectDetailPage.ReturnTextBomGridContainerNoData();
      Assert.Equal(_messages.NoDataMessage, textBomGridContainer);
      _projectsPage.ClickProjectsLink();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Sysque/Fabrication BOM is created")]
    public void ThenTheSysqueFabricationBomIsCreated()
    {
      AssertBom(_bOMResultsSysqueFabrication);
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    [When(@"the user creates an Accubid Anywhere BOM")]
    public void WhenTheUserCreatesAnAccubidAnywhereBom()
    {
      SetupBOM(_bOMFieldAccubidAnywhere);
    }

    [When(@"the user creates an Accubid Classic BOM")]
    public void WhenTheUserCreatesAnAccubidClassicBOM()
    {
      SetupBOM(_bOMFieldsAccubidClassic);
    }

    [When(@"the user creates an Accubid Classic BOM 500 Items")]
    public void WhenTheUserCreatesAnAccubidClassicBOM500Items()
    {
      SetupBOM(_bOMFieldsAccubidClassic500);
    }

    [When(@"the user creates an Autobid BOM")]
    public void WhenTheUserCreatesAnAutobidBOM()
    {
       SetupBOM(_bOMFieldsAutobid);
    }

    [When(@"the user creates an Contract Master BOM")]
    public void WhenTheUserCreatesAnContractMasterBom()
    {
      SetupBOM(_bOMFieldsContractMaster);
    }

    [When(@"the user creates an Excel Estimate Template BOM")]
    public void WhenTheUserCreatesAnExcelEstimateTemplateBom()
    {
      SetupBOM(_bOMFieldsExcelEstimateTemplate);
    }

    [When(@"the user creates an Excel Model Template BOM")]
    public void WhenTheUserCreatesAnExcelModelTemplateBom()
    {
      SetupBOM(_bOMFieldsExcelModelTemplate);
    }

    [When(@"the user creates an Sysque/Fabrication BOM")]
    public void WhenTheUserCreatesAnSysqueFabricationBom()
    {
      SetupBOM(_bOMFieldsSysqueFabrication);
    }
    private void AssertBom(BOMResults bomResults)
    {
      Assert.Equal(bomResults.ExpectedNumberOfItems, _bOMDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnBOMName());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnProjectName());
      Assert.Equal(bomResults.ExpectedManufacturer, _bOMDetailPage.ReturnManufacturerName());
      Assert.Equal(bomResults.ExpectedCatalogNumber, _bOMDetailPage.ReturnCatalogNumber());
      Assert.Equal(bomResults.ExpectedDescription, _bOMDetailPage.ReturnItemDescription());
      Assert.Equal(bomResults.ExpectedRequiredQuantity, _bOMDetailPage.ReturnRequiredQuantity());
      Assert.Equal(bomResults.ExpectedOrderedQuantity, _bOMDetailPage.ReturnOrderedQuantity());
      Assert.Equal(bomResults.ExpectedOutstandingQuantity, _bOMDetailPage.ReturnOutstandingQuantity());
    }
    private void SetupBOM(BOMCreation bOMCreation)
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(bOMCreation);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._byCheckbox);
      _bOMDetailPage.ClickCheckbox();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._bOMDeleteItem);
    }
  }
}
