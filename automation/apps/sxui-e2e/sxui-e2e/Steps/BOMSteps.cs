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
    private ProjectDetailsData _projectDetailsData;
    private ScenarioContext _scenarioContext;
    private Spinners _spinner;

    public BOMSteps(BOMHelper bOMHelper, BOMListPage bOMListPage, PricingHelper pricingHelper, ProjectHelper projectHelper,
      ProjectDetailPage projectDetailPage, BOMDetailPage bOmDetailPage, ScenarioContext scenarioContext,
      ProjectsPage projectsPage, Spinners spinners)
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
      _projectsPage = projectsPage;
      _projectDetailPage = projectDetailPage;
      _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"))[0];
      _spinner = spinners;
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
        case "Five Hundred BOM":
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
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the user deletes a BOM from a project")]
    public void WhenTheUserDeletesABOMFromAProject()
    {
      SetupBOM(_bOMFieldsAccubidClassic);
      _bOMHelper.DeleteBOMFromProject(_scenarioContext.ScenarioInfo.Title);
    }

    [Then(@"the BOM is deleted")]
    public void ThenTheBOMIsDeleted()
    {
      Assert.Equal(_messages.NoDataMessage, _bOMListPage.ReturnTextBomListNoDataElement());
      Assert.Equal(_projectDetailsData.NumberOfBomsAfterDelete, _bOMHelper.ValidateProjectHasNoBom());
      Assert.Equal(_messages.NoDataMessage, _projectDetailPage.ReturnTextBomGridContainerNoData());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the user deletes a BOM by selecting all items")]
    public void WhenTheUserDeletesABOMBySelectingAllItems()
    {
      SetupBOM(_bOMFieldsAccubidClassic);
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
    }

    [When(@"BOM pricing is initiated")]
    public void WhenBOMPricingIsInitiated()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.PickSuppliers();
    }

    //[When(@"the user creates an Accubid Anywhere BOM")]
    //public void WhenTheUserCreatesAnAccubidAnywhereBom()
    //{
    //  SetupBOM(_bOMFieldAccubidAnywhere);
    //}

    //[When(@"the user creates an Accubid Classic BOM")]
    //public void WhenTheUserCreatesAnAccubidClassicBOM()
    //{
    //  SetupBOM(_bOMFieldsAccubidClassic);
    //}

    //[When(@"the user creates an Accubid Classic BOM 500 Items")]
    //public void WhenTheUserCreatesAnAccubidClassicBOM500Items()
    //{
    //  SetupBOM(_bOMFieldsAccubidClassic500);
    //}

    //[When(@"the user creates an Autobid BOM")]
    //public void WhenTheUserCreatesAnAutobidBOM()
    //{
    //   SetupBOM(_bOMFieldsAutobid);
    //}

    //[When(@"the user creates an Contract Master BOM")]
    //public void WhenTheUserCreatesAnContractMasterBom()
    //{
    //  SetupBOM(_bOMFieldsContractMaster);
    //}

    //[When(@"the user creates an Excel Estimate Template BOM")]
    //public void WhenTheUserCreatesAnExcelEstimateTemplateBom()
    //{
    //  SetupBOM(_bOMFieldsExcelEstimateTemplate);
    //}

    //[When(@"the user creates an Excel Model Template BOM")]
    //public void WhenTheUserCreatesAnExcelModelTemplateBom()
    //{
    //  SetupBOM(_bOMFieldsExcelModelTemplate);
    //}

    //[When(@"the user creates an Sysque/Fabrication BOM")]
    //public void WhenTheUserCreatesAnSysqueFabricationBom()
    //{
    //  SetupBOM(_bOMFieldsSysqueFabrication);
    //}

    [When(@"the user creates an (.*) BOM")]
    public void WhenTheUserCreatesANewBom(string bomName)
    {
      switch (bomName)
      {
        case "Accubid Anywhere":
          SetupBOM(_bOMFieldAccubidAnywhere);
          break;
        case "Accubid Classic":
          SetupBOM(_bOMFieldsAccubidClassic);
          break;
        case "Five Hundred BOM":
          SetupBOM(_bOMFieldsAccubidClassic500);
          break;
        case "Autobid":
          SetupBOM(_bOMFieldsAutobid);
          break;
        case "Contract Master":
          SetupBOM(_bOMFieldsContractMaster);
          break;
        case "Excel Estimate Template":
          SetupBOM(_bOMFieldsExcelEstimateTemplate);
          break;
        case "Excel Model Template":
          SetupBOM(_bOMFieldsExcelModelTemplate);
          break;
        case "Sysque/Fabrication":
          SetupBOM(_bOMFieldsSysqueFabrication);
          break;
      }
    }

    private void AssertBom(BOMResults bomResults)
    {
      Assert.Equal(bomResults.ExpectedNumberOfItems, _bOMDetailPage.ReturnItemCount());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnBOMName());
      Assert.Equal(_scenarioContext.ScenarioInfo.Title, _bOMDetailPage.ReturnProjectName());
      Assert.Equal(bomResults.ExpectedManufacturer, _bOMDetailPage.ReturnManufacturerName(0));
      Assert.Equal(bomResults.ExpectedCatalogNumber, _bOMDetailPage.ReturnCatalogNumber(0));
      Assert.Equal(bomResults.ExpectedDescription, _bOMDetailPage.ReturnItemDescription());
      Assert.Equal(bomResults.ExpectedRequiredQuantity, _bOMDetailPage.ReturnRequiredQuantity());
      Assert.Equal(bomResults.ExpectedOrderedQuantity, _bOMDetailPage.ReturnOrderedQuantity());
      Assert.Equal(bomResults.ExpectedOutstandingQuantity, _bOMDetailPage.ReturnOutstandingQuantity());
    }
    private void SetupBOM(BOMCreation bOMCreation)
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, _projectFields);
      _bOMHelper.CreateBOM(bOMCreation);
      _bOMDetailPage.WaitUntilCheckBoxClickable();
      _bOMDetailPage.ClickCheckbox();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _bOMDetailPage.WaitUntilBOmDeleteItemButtonClickable();
    }
  }
}
