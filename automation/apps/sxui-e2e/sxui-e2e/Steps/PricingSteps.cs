using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Pages;
using MEP.automation.pricing.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.PricingData;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class PricingSteps : BaseSteps
  {
    private static List<BOMCreation> _bomCreationDataAll;
    private static List<PricingResultsFields> _pricingResultsFieldsDataAll;
    private BOMDetailPage _bOMDetailPage;
    private BOMCreation _bomFieldsAccubidClassic;
    private BomHelper _bOMHelper;
    private BOMListPage _bOMListPage;
    private static List<BOMResults> _bOMResultsDataAll;
    private BOMResults _bOMResultsAlternateBOMitem;
    private PricingResultsFields _initalPricingResultsFieldsWithAlternates;
    private PricingResultsFields _initalPricingResultsFieldsWithoutAlternates;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingAssertHelper _pricingAssertHelper;
    private PricingFields _pricingFields;
    private PricingHelper _pricingHelper;
    private PricingPickSuppliersFields _pricingPickSuppliersFields;
    private PricingResultsFields _pricingResultsAfterLowestPriceSelectionFields;
    private PricingResultsPage _pricingResultsPage;
    private ProjectFields _projectFields;
    private ScenarioContext _scenarioContext;
    private SetUpTearDownHelper _setupTearDownHelper;
    private PricingResultsFields _stockImages;

    public PricingSteps(BomHelper bOMHelper, PricingHelper pricingHelper, BOMDetailPage bOMDetailPage, BOMListPage bOMListPage,
            PickSuppliersPage pickSuppliersPage, PricingAssertHelper pricingAssertHelper, PricingResultsPage pricingResultsPage, ScenarioContext scenarioContext,
            SetUpTearDownHelper setUpTearDownHelper, WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _bOMHelper = bOMHelper;
      _pricingHelper = pricingHelper;
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _bOMResultsDataAll = JsonConvert.DeserializeObject<List<BOMResults>>(File.ReadAllText(@"TestData/BOMData/BOMResults.json"));
      _pricingFields = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData/PricingData.json"))[0];
      _pricingPickSuppliersFields = JsonConvert.DeserializeObject<List<PricingPickSuppliersFields>>(File.ReadAllText(@"TestData/PricingData/PricingPickSuppliersData.json"))[0];
      _pricingResultsFieldsDataAll = JsonConvert.DeserializeObject<List<PricingResultsFields>>(File.ReadAllText(@"TestData/PricingData/PricingResultsData.json"));
      _bomCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
      _bomFieldsAccubidClassic = _bomCreationDataAll[0];
      _bOMResultsAlternateBOMitem = _bOMResultsDataAll[11];
      _initalPricingResultsFieldsWithAlternates = _pricingResultsFieldsDataAll[2];
      _initalPricingResultsFieldsWithoutAlternates = _pricingResultsFieldsDataAll[0];
      _pricingResultsAfterLowestPriceSelectionFields = _pricingResultsFieldsDataAll[1];
      _pickSuppliersPage = pickSuppliersPage;
      _pricingAssertHelper = pricingAssertHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _pricingResultsPage = pricingResultsPage;
      _scenarioContext = scenarioContext;
      _setupTearDownHelper = setUpTearDownHelper;
      _stockImages = _pricingResultsFieldsDataAll[3];
    }

    [Then(@"the BOM Detail page is valid")]
    public void ThenTheBOMDetailPageIsValid()
    {
      if (_scenarioContext.ScenarioInfo.Title == "Apply Price Selections")
      {
        Assert.Equal(_pricingFields.ManualSupplierName, _bOMDetailPage.ReturnSupplierName());
        Assert.Equal(_initalPricingResultsFieldsWithoutAlternates.PricingResultsAcceptedPriceWithoutDollarSign, _bOMDetailPage.ReturnSupplierPrice());
      }
      else
      {
        //Assert.Equal("SELF-DRILLING SCREW", _bOMDetailPage.ReturnItemDescription(1));
        //Assert.Equal("65", _bOMDetailPage.ReturnRequiredQuantity(1));
        //Assert.Equal("SX - Test Distributor - Manual", _bOMDetailPage.ReturnSupplierName(1));
        //Assert.Equal("2.12", _bOMDetailPage.ReturnSupplierPrice(1));
        Assert.Equal(_bOMResultsAlternateBOMitem.ExpectedDescription, _bOMDetailPage.ReturnItemDescription(1));
        Assert.Equal(_bOMResultsAlternateBOMitem.ExpectedRequiredQuantity, _bOMDetailPage.ReturnRequiredQuantity(1));
        Assert.Equal(_bOMResultsAlternateBOMitem.ExpectedSupplierName, _bOMDetailPage.ReturnSupplierName(1));
        Assert.Equal(_bOMResultsAlternateBOMitem.ExpectedSupplierPrice, _bOMDetailPage.ReturnSupplierPrice(1));
        //Assert.True(_bOMDetailPage.IsAlternateItemIconVisible());
      }
      DeleteBOMDeleteProject();
    }

    [Then(@"the Initial Pricing Results With Alternates page is valid")]
    public void ThenTheInitialPricingResultsWithAlternatesPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_initalPricingResultsFieldsWithAlternates);
      ClickBreadcrumbBOMElement();
      DeleteBOMDeleteProject();
    }

    [Then(@"the Initial Pricing Results WithOut Alternates page is valid")]
    public void ThenTheInitialPricingResultsWithOutAlternatesPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_initalPricingResultsFieldsWithoutAlternates);
      ClickBreadcrumbBOMElement();
      DeleteBOMDeleteProject();
    }

    [Then(@"the Pick Suppliers page loads")]
    public void ThenThePickSuppliersPageLoads()
    {
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersHeader, _pickSuppliersPage.ReturnPageHeader());
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersColumnName, _pickSuppliersPage.ReturnSupplierNameColumnHeader());
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersColumnAddress, _pickSuppliersPage.ReturnSupplierAddressColumnHeader());
      ClickBreadcrumbBOMElement();
      DeleteBOMDeleteProject();
    }

    [Then(@"the Pricing Results page for Digital Supplier is valid")]
    public void ThenThePricingResultsPageForDigitalSupplierIsValid()
    {
      _pricingAssertHelper.VerifyExpectedStockStatus(_stockImages);
      ClickBreadcrumbBOMElement();
      DeleteBOMDeleteProject();
    }

    [Then(@"the Pricing Results page is valid")]
    public void ThenThePricingResultsPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_pricingResultsAfterLowestPriceSelectionFields);
      ClickBreadcrumbBOMElement();
      DeleteBOMDeleteProject();
    }

    [When(@"Alternates is not selected")]
    public void WhenAlternatesIsNotSelected()
    {
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pricingHelper.ApplyPickedSuppliers();
    }

    [When(@"Alternates is selected")]
    public void WhenAlternatesIsSelected()
    {
      _pricingHelper.ApplyPickedSuppliers();
    }

    [When(@"lowest price is selected")]
    public void WhenLowestPriceIsSelected()
    {
      SetupThenInitiatePricingPickSuppliers();
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pricingHelper.RunGetPricesAndSelectLowestPrice();
    }

    [When(@"price selections are applied")]
    public void WhenPriceSelectionsAreApplied()
    {
      SetupThenInitiatePricingPickSuppliers();
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pricingHelper.RunGetPricesAndSelectLowestPrice();   // this step clicks Get Prices and then after pricing is returned, clicks Select Lowest PRice
      //_pricingResultsPage.ClickApplySelectionsButton();
      //_pricingHelper.WaitForBOMUpdate();
      _pricingHelper.ApplySelections();
    }

    [When(@"price selections with Alternates are applied")]
    public void WhenPriceSelectionsWithAlternatesAreApplied()
    {
      _pricingHelper.RunGetPricesAndSelectLowestPrice();
      _pricingResultsPage.WaitUntilAlternateItemIconVisible();
      //_pricingResultsPage.ClickApplySelectionsButton();
      //_pricingHelper.WaitForBOMUpdate();
      //_toast.WaitForToastSuccessToBeVisible();
      _pricingHelper.ApplySelections();
    }


    private void ClickBreadcrumbBOMElement()
    {
      _bOMListPage.ClickBreadcrumbBOMElement();
      Spinners.WaitForBigBlueSpinnerToBeVisible();
      Spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    private void DeleteBOMDeleteProject()
    {
      _bOMHelper.CheckboxWaitThenClick();
      _setupTearDownHelper.DeleteBomDeleteAllProjects();
    }

    private void SetupThenInitiatePricingPickSuppliers()
    {
      _setupTearDownHelper.SetupProjectAndBOM(_bomFieldsAccubidClassic, _projectFields);
      _bOMHelper.InitiatePricing();
      _pricingHelper.PickSuppliers();
    }
  }
}
