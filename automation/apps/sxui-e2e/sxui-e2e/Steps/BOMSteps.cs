using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.pricing.Helper;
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
  public class BOMSteps
  {
    private static List<BOMCreation> _bOMCreationDataAll;
    private BOMDetailPage _bOMDetailPage;
    private BOMCreation _bOMFieldAccubidAnywhere;
    private BOMCreation _bOMFieldsAccubidClassic;
    private BOMCreation _bOMFieldsAccubidClassic500;
    private BOMCreation _bOMFieldsAutobid;
    private BOMHelper _bOMHelper;
    private static List<BOMResults> _bOMResults;
    private BOMResults _bOMResults500Items;
    private BOMResults _bOMResultsAccubidClassic;
    private BOMResults _bOMResultsAccubidAnywhere;
    private BOMResults _bOMResultsAutoBid;
    private PricingHelper _pricingHelper;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private int[] xyCoords = { 0, 0, 500, 0 };

    public BOMSteps(BOMHelper bOMHelper, PricingHelper pricingHelper, ProjectHelper projectHelper, BOMDetailPage bOmDetailPage,
                    ScenarioContext scenarioContext, WebDriverManager webDriverManager, WaitHelper waitHelper)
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
      _bOMDetailPage = bOmDetailPage;
      _bOMResults500Items = _bOMResults[1];
      _bOMResultsAccubidClassic = _bOMResults[0];
      _bOMResultsAccubidAnywhere = _bOMResults[2];
      _bOMResultsAutoBid = _bOMResults[0];
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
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

    [Then(@"the Five Hundred BOM is created")]
    public void ThenTheFiveHundredBomIsCreated()
    {
      AssertBom(_bOMResults500Items);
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
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldAccubidAnywhere);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._byCheckbox);
      _bOMDetailPage.ClickCheckbox();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._bOMDeleteItem);
    }

    [When(@"the user creates an Accubid Classic BOM")]
    public void WhenTheUserCreatesAnAccubidClassicBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._byCheckbox);
      _bOMDetailPage.ClickCheckbox();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._bOMDeleteItem);
    }

    [When(@"the user creates an Accubid Classic BOM 500 Items")]
    public void WhenTheUserCreatesAnAccubidClassicBOM500Items()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic500);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._byCheckbox);
      _bOMDetailPage.ClickCheckbox();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._bOMDeleteItem);
    }

    [When(@"the user creates an Autobid BOM")]
    public void WhenTheUserCreatesAnAutobidBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAutobid);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._byCheckbox);
      _bOMDetailPage.ClickCheckbox();
      _waitHelper.WaitUntilElementIsClickable(_bOMDetailPage._bOMDeleteItem);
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
  }
}
