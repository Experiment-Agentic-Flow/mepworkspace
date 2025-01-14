using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Takeoff.Assemblies;
using hcui_e2e.Helpers.Takeoff.EstimateAssemblies;
using hcui_e2e.Helpers.Takeoff.Library.TradeService;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.NavigationMenu;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ContentSearch
{
  [Binding]
  public sealed class ContenteSearchStep
  {
    private AssembliesHelper _assembliesHelper;
    private AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private EstimateLineItemData _cancelContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[0];
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private EstimateAssembliesHelper _estimateAssembliesHelper;
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private EstimateLineItemData _naElecNECADifficultCountBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[31];
    private EstimateLineItemData _naElecNECANormalCountBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[30];
    private EstimateLineItemData _naElecNECAVeryDifficultCountBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[32];
    private EstimateLineItemData _naElecNoSize = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[22];
    private EstimateLineItemData _naMechCountBasedMCAATradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[23];
    private EstimateLineItemData _naMechLengthBasedMCAATradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[24];
    private NavigationMenuPage _navigationMenuPage;
    private ProjectHelper _projectHelper;
    private string _scenarioRegionIndustry;
    private List<EstimateLineItemData> _searchAndtakeoffitems = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private Spinners _spinner;
    private TradeServiceHelper _tradeServiceHelper;
    private EstimateLineItemData _ukAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[40];
    private EstimateLineItemData chContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[3];
    private List<EstimateLineItemData> contentData = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"));
    private EstimateLineItemData Cus_naElecLengthAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[13];
    private EstimateLineItemData Cus_naElecLnCAssemblies = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[15];
    private EstimateLineItemData Cus_naElecLnCAssemblies_ = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[17];
    private EstimateLineItemData Cus_naElecLnCAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[12];
    private EstimateLineItemData customLengthAndCountAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[18];
    private int index = 0;
    private EstimateLineItemData naElecCusAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[10];
    private EstimateLineItemData naElecdrilldownitem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[25];
    private EstimateLineItemData naElecLnCAssemblies = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[14];
    private EstimateLineItemData naElecLnCAssemblies_ = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[16];
    private EstimateLineItemData naElecLnCAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[11];
    private string quantity = "  10  ";
    private EstimateLineItemData ukContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[2];
    private int[] xyCoordsToScrollLeft = { 500, 0, 0, 0 };
    private int[] xyCoordsToScrollRight = { 0, 0, 500, 0 };
    public ContenteSearchStep(AssertHelper assertHelper, AuditTrailPage auditTrailPage,
      CommonHelper commonHelper, ContentSearchPage contentSearchPage,
      AssembliesHelper assembliesHelper,
      NavigationMenuPage navigationMenuPage,
      TradeServiceHelper tradeServiceHelper,
      EstimateAssembliesHelper estimateAssembliesHelper,
      ProjectHelper projectHelper,
      ScenarioContext scenarioContext, Spinners spinner)
    {
      _assertHelper = assertHelper;
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _contentSearchPage = contentSearchPage;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _spinner = spinner;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _assembliesHelper = assembliesHelper;
      _tradeServiceHelper = tradeServiceHelper;
      _estimateAssembliesHelper = estimateAssembliesHelper;
    }

    [Given(@"the estimator choose to take off a count based assembly")]
    public void GivenTheEstimatorChooseToTakeOffACountBasedAssembly()
    {
      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _commonHelper.Takeoff(_countBasedAssembly, quantity, true);
    }

    [Given(@"the estimator choose to take off a length and count based assembly")]
    public void GivenTheEstimatorChooseToTakeOffALengthAndCountBasedAssembly()
    {
      _assembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _commonHelper.Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    [Given(@"the estimator choose to take off a length based assembly")]
    public void GivenTheEstimatorChooseToTakeOffALengthBasedAssembly()
    {
      _assembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _commonHelper.Takeoff(_lengthBasedAssembly, quantity, true);
    }

    [Given(@"the estimator creates an estimate with library items")]
    public void GivenTheEstimatorCreatesAnEstimateWithLibraryItems()
    {
      _commonHelper.CommonStepsToCreateEstimateAndTakeoffLibraryItemsInFullscreen();
    }

    [Given(@"the estimator creates a project, estimate and clicks the takeoff without drawings button")]
    public void GivenTheEstimatorCreatesAProjectEstimateAndClicksTheTakeOffWithoutDrawingsButton()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
    }

    [Given(@"the estimator creates a project, MCAA estimate and clicks the takeoff without drawings button")]
    public void GivenTheEstimatorCreatesAProjectMCAAEstimateAndClicksTheTakeOffWithoutDrawingsButton()
    {
      _commonHelper.CommonStepsTillMCAATakeOffWithoutDrawings();
    }

    [Given(@"the estimator takeoff a count based Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber, _countBasedTradeServiceContent);
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInFullscreen();
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphical(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyInFullscreen();
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyInGraphical();
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a length based Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Length based Trade Service item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length only Assembly in Graphical Takeoff with multiple Drawings")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyInGraphicalTakeoffWithMultipleDrawings()
    {
      _commonHelper.CommonStepsToTakeoffLengthOnlyAssemblyWithMultipleDrawingsInGraphical();
    }

    [Given(@"the estimator takeoff a Length only Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Length only Assembly item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphical();
    }

    [Given(@"the estimator takeoff a Length only Assembly item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates")]
    public void GivenTheEstimatorTakeoffCountOnlyAssemblyItemsInGraphicalEstimates()
    {
      _commonHelper.CommonStepsToTakeoffCountOnlyAssemblyItemsWithMultipleDrawingsAndNoDrawingInGraphical();

      _navigationMenuPage.ClickSummaryLink();
    }

    [Given(@"the estimator takeoff multiple instance count based trade service item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceCountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _tradeServiceHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
        _commonHelper.Takeoff(_countBasedTradeServiceContent, quantity, true);
      }
    }

    [Given(@"the estimator takeoff multiple instance length based trade service item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceLengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _tradeServiceHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
        _commonHelper.Takeoff(_lengthBasedTradeService, quantity, true);
      }
    }

    [Given(@"the estimator takeoff no size trade service item")]
    public void GivenTheEstimatorTakeoffNoSizeTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _tradeServiceHelper.SearchForContent(_naElecNoSize.Source, _naElecNoSize.CatalogNumber);
        _commonHelper.Takeoff(_naElecNoSize, _naElecNoSize.Quantity, true);
      }
    }

    [Given(@"the estimator takeoff a count based Trade Service item in Fullscreen Takeoff to get supplier pricing with Alternates OFF")]
    public void GivenTheEstimatorTakesOffACountBasedTradeServiceItemInFullscreenTakeoffToGetSupplierPricing()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(_searchAndtakeoffitems[36].Source, _searchAndtakeoffitems[36].CatalogNumber, _searchAndtakeoffitems[36]);
    }

    [Given(@"the estimator takeoff a count based Trade Service item in Fullscreen Takeoff to get supplier pricing")]
    public void GivenTheEstimatorTakesOffACountBasedTradeServiceItemInFullscreenTakeoffToGetSupplierPricingWithAlternatesON()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(_searchAndtakeoffitems[37].Source, _searchAndtakeoffitems[37].CatalogNumber, _searchAndtakeoffitems[37]);
    }

    [Given(@"the estimator takeoff a Count based Trade Service item in Graphical Takeoff")]
    public void GivenTheEstimatorTakesOffACountBasedTradeServiceItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInGraphical();
    }

    [Given(@"the estimator takeoff a Length based Trade Service item in Graphical Takeoff")]
    public void GivenTheEstimatorTakesOffALengthBasedTradeServiceItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphical();
    }

    [Given(@"the estimator takeoff a Luckins item in Fullscreen Takeoff to get supplier pricing with Alternates OFF")]
    public void GivenTheEstimatorTakesOffALuckinsItemInFullscreenTakeoffToGetSupplierPricingWithAlternatesOFF()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen(_searchAndtakeoffitems[47].Source, _searchAndtakeoffitems[47].CatalogNumber, contentData[47]);
    }

    [Then(@"the assembly is displayed in the audit trail")]
    public void ThenTheAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_ukAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the count based assembly item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedAssemblyItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_countBasedAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the count based NECA Difficult Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedNECADifficultTradeServiceItem()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      AssertHelper(_naElecNECADifficultCountBasedTradeServiceItem);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the count based NECA Normal Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedNECANormalTradeServiceItem()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      AssertHelper(_naElecNECANormalCountBasedTradeServiceItem);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the count based NECA Very Difficult Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedNECAVeryDifficultTradeServiceItem()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      AssertHelper(_naElecNECAVeryDifficultCountBasedTradeServiceItem);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the count based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedTradeServiceItem()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      AssertHelper(_countBasedTradeServiceContent);

      _projectHelper.DeleteAllProjects();
    }
    [Then(@"the Audit Trail Grid contains the length and count based assembly item")]
    public void ThenTheAuditTrailGridContainsTheLengthAndCountBasedAssemblyItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_lengthAndCountBasedAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the length based assembly item")]
    public void ThenTheAuditTrailGridContainsTheLengthBasedAssemblyItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_lengthBasedAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the length based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheLengthBasedTradeServiceItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_lengthBasedTradeService);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the NA Mech count based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheNAMechCountBasedTradeServiceItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_naMechCountBasedMCAATradeServiceItem);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the NA Mech length based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheNAMechLengthBasedTradeServiceItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_naMechLengthBasedMCAATradeServiceItem);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid does not contain any item")]
    public void ThenTheAuditTrailGridDoesNotContainAnyItem()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Contains(_cancelContent.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the correct details are shown in the side panel")]
    public void ThenTheCorrectDetailsAreShownInTheSidePanel()
    {
      Assert.Equal(_contentSearchPage.ReturnTextForAssemblyDescription(), _contentSearchPage.ReturnTextForAssemblyName());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom Assembly is displayed in the audit trail")]
    public void ThenTheCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, naElecCusAssembliesContent, 0);
      _auditTrailPage.ClickScrollBar(index);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollLeft);
    }
    [Then(@"the length and count based assembly content is not displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedAssemblyContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Contains(_lengthAndCountBasedAssembly.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length and Count based Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, Cus_naElecLnCAssemblies, 0);
      _auditTrailPage.ClickScrollBar(index);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollLeft);
    }

    [Then(@"the Length and Count Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, Cus_naElecLnCAssembliesContent, 0);
      _auditTrailPage.ClickScrollBar(index);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollLeft);
    }
    [Then(@"the length based assembly content is not displayed in the audit trail")]
    public void ThenTheLengthBasedAssemblyContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Contains(_lengthBasedAssembly.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length based Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthBasedCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, Cus_naElecLengthAssembliesContent, 0);
      _auditTrailPage.ClickScrollBar(index);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollLeft);
    }
    [Then(@"the length based Trade Service item is not displayed in the audit trail")]
    public void ThenTheLengthBasedTradeServiceItemIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Contains(_lengthBasedTradeService.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the LnC Assembly is displayed in the audit trail")]
    public void ThenTheLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, Cus_naElecLnCAssemblies_, 0);
      _auditTrailPage.ClickScrollBar(index);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollLeft);
    }

    [Then(@"the LnC Assembly with Custom Length based item is displayed in the audit trail")]
    public void ThenTheLnCAssemblyWithCustomLengthBasedItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, customLengthAndCountAssembly, 0);
      _auditTrailPage.ClickScrollBar(index);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollLeft);
    }

    [Then(@"the Takeoff Panel Grid contains correct count based Trade Service item details")]
    public void ThenTheTakeoffPanelGridContainsCorrectCountBasedTradeServiceItemDetails()
    {
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      AssertHelperforDrilldown(naElecdrilldownitem);
      _contentSearchPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels length and count based assembly take off")]
    public void WhenTheEstimatorCancelsLengthAndCountBasedAssemblyTakeOff()
    {
      _commonHelper.CancelTakeoffContent(_lengthAndCountBasedAssembly, quantity, true);
    }

    [When(@"the estimator cancels length based assembly take off")]
    public void WhenTheEstimatorCancelsLengthBasedAssemblyTakeOff()
    {
      _commonHelper.CancelTakeoffContent(_lengthBasedAssembly, quantity, true);
    }

    [When(@"the estimator cancels take off")]
    public void WhenTheEstimatorCancelsTakeOff()
    {
      _commonHelper.CancelTakeoffContent(_countBasedTradeServiceContent, quantity, true);
    }

    [When(@"the estimator cancels the length based Trade Service item")]
    public void WhenTheEstimatorCancelsTheLengthBasedTradeServiceItem()
    {
      _commonHelper.CancelTakeoffContent(_lengthBasedTradeService, quantity, true);
    }

    [When(@"the estimator choose to Take off a count based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffACountBasedCustomAssembly()
    {
      _assembliesHelper.CommonStepsToSearchForAssemblies(_countBasedAssembly.Source, _countBasedAssembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddAssemblyItem();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(_countBasedAssembly, quantity, true);
    }

    [When(@"the estimator choose to Take off a length and count based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthAndCountBasedCustomAssembly()
    {
      _assembliesHelper.CommonStepsToSearchForAssemblies(naElecLnCAssembliesContent.Source, naElecLnCAssembliesContent.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddAssemblyItem();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(naElecLnCAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to Take off a length based Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedAssembly()
    {
      _assembliesHelper.CommonStepsToSearchForAssemblies(naElecLnCAssemblies.Source, naElecLnCAssemblies.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddAssemblyItem();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(naElecLnCAssemblies, quantity, true);
    }

    [When(@"the estimator choose to Take off a length based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedCustomAssembly()
    {
      _assembliesHelper.CommonStepsToSearchForAssemblies(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddAssemblyItem();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(_lengthBasedAssembly, quantity, true);
    }

    [When(@"the estimator choose to Take off a LnC Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALnCAssembly()
    {
      _assembliesHelper.CommonStepsToSearchForAssemblies(naElecLnCAssemblies_.Source, naElecLnCAssemblies_.SearchString);

      _assembliesHelper.CommonStepsBeforeTakeoffAssembly();

      _estimateAssembliesHelper.AddAssemblyItem();

      _estimateAssembliesHelper.TakeoffEstimateAssemblies(naElecLnCAssemblies_, quantity, true);
    }

    [When(@"the estimator creates and commits a count and length based Assembly item")]
    public void WhenTheEstimatorCreatesAndCommitsACountAndLengthBasedAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForLengthAndCountBasedAssembly();
      WhenTheEstimatorTakesOffTheLengthAndCountBasedAssemblyContent();
    }

    [When(@"the estimator creates and commits a count based Assembly item")]
    public void WhenTheEstimatorCreatesAndCommitsACountBasedAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForACountBasedAssembly();
      WhenTheEstimatorTakesOffTheCountBasedAssemblyContent();
    }

    [When(@"the estimator creates and commits a count based trade service item")]
    public void WhenTheEstimatorCreatesAndCommitsACountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForACountBasedTradeService();
      WhenTheEstimatorTakesOffTheTradeServiceContent();
    }

    [When(@"the estimator creates and commits a length based Assembly item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthBasedAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForLengthBasedAssembly();
      WhenTheEstimatorTakesOffTheLengthBasedAssemblyContent();
    }

    [When(@"the estimator creates and commits a length based trade service item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForLengthBasedTradeService();
      WhenTheEstimatorTakesOffTheLengthBasedTradeServiceContent();
    }

    [When(@"the estimator drillsdown and opens an assembly")]
    public void WhenTheEstimatorDrillsdownAndOpensAnAssembly()
    {
      _assembliesHelper.DrilldownForAssembly();
    }

    [When(@"the estimator drillsdown to a UK assembly")]
    public void WhenTheEstimatorDrillsdownToAUKAssembly()
    {
      _assembliesHelper.DrilldownToUKAssembly();
    }
    [When(@"the estimator searches for a count based assembly")]
    public void WhenTheEstimatorSearchesForACountBasedAssembly()
    {
      _assembliesHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
    }

    [When(@"the estimator searches for a count based NECA Difficult Trade Service")]
    public void WhenTheEstimatorSearchesForACountBasedNECADifficultTradeService()
    {
      _tradeServiceHelper.SearchForContent(_naElecNECADifficultCountBasedTradeServiceItem.Source, _naElecNECADifficultCountBasedTradeServiceItem.CatalogNumber);
    }

    [When(@"the estimator searches for a count based NECA Normal Trade Service")]
    public void WhenTheEstimatorSearchesForACountBasedNECANormalTradeService()
    {
      _tradeServiceHelper.SearchForContent(_naElecNECANormalCountBasedTradeServiceItem.Source, _naElecNECANormalCountBasedTradeServiceItem.CatalogNumber);
    }

    [When(@"the estimator searches for a count based NECA Very Difficult Trade Service")]
    public void WhenTheEstimatorSearchesForACountBasedNECAVeryDifficultTradeService()
    {
      _tradeServiceHelper.SearchForContent(_naElecNECAVeryDifficultCountBasedTradeServiceItem.Source, _naElecNECAVeryDifficultCountBasedTradeServiceItem.CatalogNumber);
    }

    [When(@"the estimator searches for a count based Trade Service")]
    public void WhenTheEstimatorSearchesForACountBasedTradeService()
    {
      _tradeServiceHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
    }
    [When(@"the estimator searches for a UK assembly")]
    public void WhenTheEstimatorSearchesForAUKAssembly()
    {
      _assembliesHelper.SearchForAssembly(_ukAssembly.Source, _ukAssembly.SearchString);
    }

    [When(@"the estimator searches for count based Trade Service using the drilldown search")]
    public void WhenTheEstimatorSearchesForCountBasedTradeServiceUsingTheDrilldownSearch()
    {
      _tradeServiceHelper.DrilldownForTradeService();
    }

    [When(@"the estimator searches for length and count based assembly")]
    public void WhenTheEstimatorSearchesForLengthAndCountBasedAssembly()
    {
      _assembliesHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
    }

    [When(@"the estimator searches for length based assembly")]
    public void WhenTheEstimatorSearchesForLengthBasedAssembly()
    {
      _assembliesHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
    }

    [When(@"the estimator searches for length based Trade Service")]
    public void WhenTheEstimatorSearchesForLengthBasedTradeService()
    {
      _tradeServiceHelper.SearchContent(_lengthBasedTradeService, _scenarioRegionIndustry);
    }

    [When(@"the estimator searches for NA Mech count based Trade Service")]
    public void WhenTheEstimatorSearchesForNAMechCountBasedTradeService()
    {
      _tradeServiceHelper.SearchContent(_naMechCountBasedMCAATradeServiceItem, _scenarioRegionIndustry);
    }

    [When(@"the estimator searches for NA Mech length based Trade Service")]
    public void WhenTheEstimatorSearchesForNAMechLengthBasedTradeService()
    {
      _tradeServiceHelper.SearchContent(_naMechLengthBasedMCAATradeServiceItem, _scenarioRegionIndustry);
    }
    [When(@"the estimator takes off a count based Trade service item")]
    public void WhenTheEstimatorTakesOffACountBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      WhenTheEstimatorSearchesForACountBasedTradeService();
      WhenTheEstimatorTakesOffTheTradeServiceContent();
    }

    [When(@"the estimator takes off a length based Trade service item")]
    public void WhenTheEstimatorTakesOffALengthBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      WhenTheEstimatorSearchesForLengthBasedTradeService();
      WhenTheEstimatorTakesOffTheLengthBasedTradeServiceContent();
    }
    [When(@"the estimator takes off the count based assembly content")]
    public void WhenTheEstimatorTakesOffTheCountBasedAssemblyContent()
    {
      _commonHelper.Takeoff(_countBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the count based NECA Difficult Trade Service content")]
    public void WhenTheEstimatorTakesOffTheCountBasedNECADifficultTradeServiceContent()
    {
      _commonHelper.Takeoff(_naElecNECADifficultCountBasedTradeServiceItem, quantity, true);
    }

    [When(@"the estimator takes off the count based NECA Normal Trade Service content")]
    public void WhenTheEstimatorTakesOffTheCountBasedNECANormalTradeServiceContent()
    {
      _commonHelper.Takeoff(_naElecNECANormalCountBasedTradeServiceItem, quantity, true);
    }

    [When(@"the estimator takes off the count based NECA Very Difficult Trade Service content")]
    public void WhenTheEstimatorTakesOffTheCountBasedNECAVeryDifficultTradeServiceContent()
    {
      _commonHelper.Takeoff(_naElecNECAVeryDifficultCountBasedTradeServiceItem, quantity, true);
    }

    [When(@"the estimator takes off the length and count based assembly content")]
    public void WhenTheEstimatorTakesOffTheLengthAndCountBasedAssemblyContent()
    {
      _commonHelper.Takeoff(_lengthAndCountBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the length based assembly content")]
    public void WhenTheEstimatorTakesOffTheLengthBasedAssemblyContent()
    {
      _commonHelper.Takeoff(_lengthBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the length based Trade Service content")]
    public void WhenTheEstimatorTakesOffTheLengthBasedTradeServiceContent()
    {
      _commonHelper.Takeoff(_lengthBasedTradeService, quantity, true);
    }

    [When(@"the estimator takes off the NA Mech count based Trade Service content")]
    public void WhenTheEstimatorTakesOffTheNAMechCountBasedTradeServiceContent()
    {
      _commonHelper.Takeoff(_naMechCountBasedMCAATradeServiceItem, quantity, true, _scenarioRegionIndustry);
    }

    [When(@"the estimator takes off the NA Mech length based Trade Service content")]
    public void WhenTheEstimatorTakesOffTheNAMechLengthBasedTradeServiceContent()
    {
      _commonHelper.Takeoff(_naMechLengthBasedMCAATradeServiceItem, quantity, true, _scenarioRegionIndustry);
    }
    [When(@"the estimator take off the item")]
    [When(@"the estimator takes off the Trade Service content")]
    public void WhenTheEstimatorTakesOffTheTradeServiceContent()
    {
      _commonHelper.Takeoff(_countBasedTradeServiceContent, quantity, true);
    }

    [When(@"the estimator takesoff the UK assembly")]
    public void WhenTheEstimatorTakesoffTheUKAssembly()
    {
      _commonHelper.Takeoff(_ukAssembly, quantity, true, _scenarioRegionIndustry);
    }

    [When(@"the estimator cancels assembly take off")]
    public void WhenTheUserCancelsAssemblyTakeOff()
    {
      _commonHelper.CancelTakeoffContent(_countBasedAssembly, quantity, true);
    }
    private void AssertHelper(EstimateLineItemData contentIndustry)
    {
      Assert.Equal(contentIndustry.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));

      Assert.Equal(contentIndustry.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));

      if (contentIndustry != chContent)
      {
        Assert.Equal(contentIndustry.Size, _auditTrailPage.ReturnTextForSize(index));
      }
      if (!string.IsNullOrEmpty(contentIndustry.Area))
      {
        Assert.Equal(contentIndustry.Area, _auditTrailPage.ReturnTextForArea(index));
      }
      Assert.Equal(contentIndustry.Drawing, _auditTrailPage.ReturnTextForDrawing(index));
      _auditTrailPage.ClickScrollBar(contentIndustry.Drawing == "No drawing" ? index : index + 1);
      _auditTrailPage.MoveSummaryScrollbarToRight(xyCoordsToScrollRight);

      if (contentIndustry.MeasureType == "Count Based")
      {
        Assert.Equal(contentIndustry.Quantity, _auditTrailPage.ReturnTextForCount(index));
      }
      else
      {
        Assert.Equal(contentIndustry.Quantity, _auditTrailPage.ReturnTextForLength(index));
      }

      Assert.Equal(contentIndustry.Price, _auditTrailPage.ReturnTextForPrice(index));

      Assert.Equal(contentIndustry.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));

      Assert.Equal(contentIndustry.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));

      Assert.Equal(contentIndustry.Labor, _auditTrailPage.ReturnTextForLaborHrs(index));

      Assert.Equal(contentIndustry.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));

      Assert.Equal(contentIndustry.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));

      Assert.Equal(contentIndustry.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));

      Assert.Equal(contentIndustry.TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));

      Assert.Equal(contentIndustry.Origin, _auditTrailPage.ReturnTextForOrigin(index));

      Assert.Equal(contentIndustry.Source, _auditTrailPage.ReturnTextForSource(index));
    }
    private void AssertHelperforDrilldown(EstimateLineItemData contentIndustry)
    {
      Assert.Equal(contentIndustry.CatalogNumber, _contentSearchPage.CatalogNumber());

      Assert.Equal(contentIndustry.Size, _contentSearchPage.Size());

      Assert.Equal(contentIndustry.ItemDescription, _contentSearchPage.ItemDescription());

      Assert.Equal(contentIndustry.MeasureType, _contentSearchPage.ItemType());

      Assert.Equal(contentIndustry.Price, _contentSearchPage.Price());

      Assert.Equal(contentIndustry.Labor, _contentSearchPage.Labor());

      Assert.Equal(contentIndustry.PriceUnit, _contentSearchPage.PriceUnit());

      Assert.Equal(contentIndustry.LaborUnit, _contentSearchPage.LaborUnit());
    }
  }
}
