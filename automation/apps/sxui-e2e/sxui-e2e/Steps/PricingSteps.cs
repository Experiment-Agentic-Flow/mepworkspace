using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.pricing.Helper;
using MEP.automation.pricing.Pages;
using MEP.automation.pricing.TestData;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace sxui_e2e.Steps
{
  [Binding]
  public class PricingSteps
  {
    public int previousItemCount;
    private static List<PricingResultsFields> _pricingResultsFieldsDataAll;
    private BOMDetailPage _bOMDetailPage;
    private BOMListPage _bOMListPage;
    private BOMHelper _bOMHelper;
    private PricingResultsFields _initalPricingResultsFieldsWithAlternates;
    private PricingResultsFields _initalPricingResultsFieldsWithoutAlternates;
    private PickSuppliersPage _pickSuppliersPage;
    private PricingAssertHelper _pricingAssertHelper;
    private PricingFields _pricingFields;
    private PricingHelper _pricingHelper;
    private PricingPickSuppliersFields _pricingPickSuppliersFields;
    private PricingResultsFields _pricingResultsAfterLowestPriceSelectionFields;
    private ProjectFields _projectFields;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public PricingSteps(BOMHelper bOMHelper, PricingHelper pricingHelper, BOMDetailPage bOMDetailPage, BOMListPage bOMListPage, PickSuppliersPage pickSuppliersPage,
                        PricingAssertHelper pricingAssertHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext, WaitHelper waitHelper, WebDriverManager webDriverManager)
    {
      _bOMHelper = bOMHelper;
      _pricingHelper = pricingHelper;
      _bOMDetailPage = bOMDetailPage;
      _bOMListPage = bOMListPage;
      _pricingFields = JsonConvert.DeserializeObject<List<PricingFields>>(File.ReadAllText(@"TestData/PricingData.json"))[0];
      _pricingPickSuppliersFields = JsonConvert.DeserializeObject<List<PricingPickSuppliersFields>>(File.ReadAllText(@"TestData/PricingPickSuppliersData.json"))[0];
      _pricingResultsFieldsDataAll = JsonConvert.DeserializeObject<List<PricingResultsFields>>(File.ReadAllText(@"TestData/PricingResultsData.json"));
      _initalPricingResultsFieldsWithAlternates = _pricingResultsFieldsDataAll[2];
      _initalPricingResultsFieldsWithoutAlternates = _pricingResultsFieldsDataAll[0];
      _pricingResultsAfterLowestPriceSelectionFields = _pricingResultsFieldsDataAll[1];
      _pickSuppliersPage = pickSuppliersPage;
      _pricingAssertHelper = pricingAssertHelper;
      _scenarioContext = scenarioContext;
      _projectHelper = projectHelper;
      _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
    }

    [Then(@"the BOM Detail page is valid")]
    public void ThenTheBOMDetailPageIsValid()
    {
      _waitHelper.PowerNap("large");
      Assert.Equal(_pricingFields.ManualSupplierName, _bOMDetailPage.ReturnSupplierName());
      Assert.Equal(_initalPricingResultsFieldsWithoutAlternates.PricingResultsAcceptedPriceWithoutDollarSign, _bOMDetailPage.ReturnSupplierPrice());
      _bOMListPage.ClickBreadcrumbBOMElement();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _bOMDetailPage.ClickCheckbox();                       // clicks first checkbox:  BOM SelectAll 
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Initial Pricing Results With Alternates page is valid")]
    public void ThenTheInitialPricingResultsWithAlternatesPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_initalPricingResultsFieldsWithAlternates);
      _bOMListPage.ClickBreadcrumbBOMElement();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _bOMDetailPage.ClickCheckbox();                       // clicks first checkbox:  BOM SelectAll 
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Initial Pricing Results WithOut Alternates page is valid")]
    public void ThenTheInitialPricingResultsWithOutAlternatesPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_initalPricingResultsFieldsWithoutAlternates);
      _bOMListPage.ClickBreadcrumbBOMElement();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _bOMDetailPage.ClickCheckbox();                       // clicks first checkbox:  BOM SelectAll 
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Pick Suppliers page loads")]
    public void ThenThePickSuppliersPageLoads()
    {
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersHeader, _pickSuppliersPage.ReturnPageHeader());
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersColumnName, _pickSuppliersPage.ReturnSupplierNameColumnHeader());
      Assert.Equal(_pricingPickSuppliersFields.PickSuppliersColumnAddress, _pickSuppliersPage.ReturnSupplierAddressColumnHeader());
      _bOMListPage.ClickBreadcrumbBOMElement();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _bOMDetailPage.ClickCheckbox();                       // clicks first checkbox:  BOM SelectAll 
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Pricing Results page is valid")]
    public void ThenThePricingResultsPageIsValid()
    {
      _pricingAssertHelper.AssertPricingResults(_pricingResultsAfterLowestPriceSelectionFields);
      _bOMListPage.ClickBreadcrumbBOMElement();
      _bOMListPage.WaitUntilBreadcrumbBOMListIsVisible();
      _bOMDetailPage.ClickCheckbox();                       // clicks first checkbox:  BOM SelectAll 
      _bOMHelper.DeleteBOMByDeleteAllBOMItems();
      _projectHelper.DeleteAllProjects();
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
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title + " Project", _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.PickSuppliers();
      _pickSuppliersPage.ClickAlternatesSwitch();
      _pricingHelper.SelectLowestPrice();
      _webDriverManager.WebDriver.Manage().Window.Maximize();
    }

    [When(@"price selections are applied")]
    public void WhenPriceSelectionsAreApplied()
    {
      _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title + " Project", _projectFields);
      _bOMHelper.CreateBOMAndInitiatePricing();
      _pricingHelper.PickSuppliers();
      _pricingHelper.SelectLowestPrice();
      _pricingHelper.ApplyPriceSelections();
    }
  }
}
