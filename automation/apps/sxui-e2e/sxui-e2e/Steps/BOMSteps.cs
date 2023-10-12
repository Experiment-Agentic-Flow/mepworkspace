using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.pricing.Helper;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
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
    private BOMDetailPage _bomdetailPage;
    private BOMCreation _bOMFieldsAccubidClassic;
    private BOMCreation _bOMFieldsAutobid;
    private BOMHelper _bOMHelper;
    private BOMResults _bOMResults;
    private PricingHelper _pricingHelper;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;
    private ScenarioContext _scenarioContext;
    private int[] xyCoords = { 0, 0, 500, 0 };
    private WebDriverManager _webDriverManager;


    public BOMSteps(BOMHelper bOMHelper, PricingHelper pricingHelper, ProjectHelper projectHelper, BOMDetailPage bomdetailPage,
                    ScenarioContext scenarioContext, WebDriverManager webDriverManager, WaitHelper waitHelper)
    {
      _bOMHelper = bOMHelper;
      _projectHelper = projectHelper;
      _pricingHelper = pricingHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _bOMResults = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMResults.json"))[0];
      _bOMCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMCreation.json"));
      _bOMFieldsAccubidClassic = _bOMCreationDataAll[0];
      _bOMFieldsAutobid = _bOMCreationDataAll[1];
      _bomdetailPage = bomdetailPage;
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
    }

    [Then(@"the BOM is created")]
    public void ThenTheBOMIsCreated()
    {     
      Assert.Equal(_bOMResults.ExpectedNumberOfItems, _bomdetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomdetailPage.ReturnBOMName());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bomdetailPage.ReturnProjectName());
      Assert.Equal(_bOMResults.ExpectedManufacturer, _bomdetailPage.ReturnManufacturerName());
      Assert.Equal(_bOMResults.ExpectedCatalogNumber, _bomdetailPage.ReturnCatalogNumber());
      Assert.Equal(_bOMResults.ExpectedDescription, _bomdetailPage.ReturnItemDescription());
      _waitHelper.PowerNap("large");
      _bomdetailPage.MoveScrollbarToRight(xyCoords);
      _waitHelper.PowerNap("large");
      Assert.Equal(_bOMResults.ExpectedRequiredQuantity, _bomdetailPage.ReturnRequiredQuantity());
      Assert.Equal(_bOMResults.ExpectedOrderedQuantity, _bomdetailPage.ReturnOrderedQuantity());
      Assert.Equal(_bOMResults.ExpectedOutstandingQuantity, _bomdetailPage.ReturnOutstandingQuantity());
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    [When(@"the user creates an Accubid Classic BOM")]
    public void WhenTheUserCreatesAnAccubidClassicBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAccubidClassic);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.PowerNap("large");
    }

    [When(@"the user creates an Autobid BOM")]
    public void WhenTheUserCreatesAnAutobidBOM()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(_bOMFieldsAutobid);
      _webDriverManager.WebDriver.Manage().Window.Maximize();
      _waitHelper.PowerNap("large");
    }
  }
}
