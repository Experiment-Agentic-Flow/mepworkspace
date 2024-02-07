using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Helpers.Estimates;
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
    private AuditTrailPage _auditTrailPage;
    private NavigationMenuPage _navigationMenuPage;
    private EstimateLineItemData _cancelContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[0];
    private CommonHelper _commonHelper;
    private ContentSearchHelper _contentSearchHelper;
    private ContentSearchPage _contentSearchPage;
    private EstimateLineItemData _countBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData _countBasedTradeServiceContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private CustomAssemblyHelper _customAssemblyHelper;
    private EstimateHelper _estimateHelper;
    private ProjectHelper _projectHelper;
    private string _scenarioRegionIndustry;
    private EstimateLineItemData chContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[3];
    private EstimateLineItemData Cus_naElecLengthAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[13];
    private EstimateLineItemData Cus_naElecLnCAssemblies = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[15];
    private EstimateLineItemData Cus_naElecLnCAssemblies_ = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[17];
    private EstimateLineItemData Cus_naElecLnCAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[12];
    private EstimateLineItemData customLengthAndCountAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[18];
    private int index = 0;
    private EstimateLineItemData naElecCusAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[10];
    private EstimateLineItemData _lengthAndCountBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private EstimateLineItemData _lengthBasedAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private EstimateLineItemData naElecLnCAssemblies = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[14];
    private EstimateLineItemData naElecLnCAssemblies_ = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[16];
    private EstimateLineItemData naElecLnCAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[11];
    private EstimateLineItemData _lengthBasedTradeService = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private string quantity = "  10  ";
    private EstimateLineItemData ukContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[2];
    private EstimateLineItemData _naElecNoSize = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[22];
    private EstimateLineItemData _naMechCountBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[23];
    private EstimateLineItemData _naMechLengthBasedTradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[26];
    private EstimateLineItemData _naMechCountBasedMCAATradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[28];
    private EstimateLineItemData _naMechLengthBasedMCAATradeServiceItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[29];

    private EstimateLineItemData naElecdrilldownitem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[30];
    private Spinners _spinner;

    public ContenteSearchStep(AuditTrailPage auditTrailPage,
      CommonHelper commonHelper, ContentSearchPage contentSearchPage,
      CustomAssemblyHelper customAssemblyHelper, ContentSearchHelper contentSearchHelper,
      NavigationMenuPage navigationMenuPage,
      ProjectHelper projectHelper, EstimateHelper estimateHelper, ScenarioContext scenarioContext, Spinners spinner)
    {
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _contentSearchPage = contentSearchPage;
      _customAssemblyHelper = customAssemblyHelper;
      _estimateHelper = estimateHelper;
      _navigationMenuPage = navigationMenuPage;
      _projectHelper = projectHelper;
      _spinner = spinner;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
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

    [Then(@"the Audit Trail Grid contains the count based assembly item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedAssemblyItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_countBasedAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid contains the count based Trade Service item")]
    public void ThenTheAuditTrailGridContainsTheCountBasedTradeServiceItem()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();

      AssertHelper(_countBasedTradeServiceContent);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Audit Trail Grid does not contain any item")]
    public void ThenTheAuditTrailGridDoesNotContainAnyItem()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(_cancelContent.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom Assembly is displayed in the audit trail")]
    public void ThenTheCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(naElecCusAssembliesContent);
    }

    [Then(@"the Audit Trail Grid contains the length and count based assembly item")]
    public void ThenTheAuditTrailGridContainsTheLengthAndCountBasedAssemblyItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_lengthAndCountBasedAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length and count based assembly content is not displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedAssemblyContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(_lengthAndCountBasedAssembly.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length and Count based Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssemblies);
    }

    [Then(@"the Length and Count Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssembliesContent);
    }

    [Then(@"the Audit Trail Grid contains the length based assembly item")]
    public void ThenTheAuditTrailGridContainsTheLengthBasedAssemblyItem()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(_lengthBasedAssembly);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based assembly content is not displayed in the audit trail")]
    public void ThenTheLengthBasedAssemblyContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(_lengthBasedAssembly.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length based Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthBasedCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLengthAssembliesContent);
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

    [Then(@"the length based Trade Service item is not displayed in the audit trail")]
    public void ThenTheLengthBasedTradeServiceItemIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(_lengthBasedTradeService.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the LnC Assembly is displayed in the audit trail")]
    public void ThenTheLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssemblies_);
    }

    [Then(@"the LnC Assembly with Custom Length based item is displayed in the audit trail")]
    public void ThenTheLnCAssemblyWithCustomLengthBasedItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(customLengthAndCountAssembly);
    }

    [When(@"the estimator cancels length and count based assembly take off")]
    public void WhenTheEstimatorCancelsLengthAndCountBasedAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(_lengthAndCountBasedAssembly, quantity, true);
    }

    [When(@"the estimator cancels length based assembly take off")]
    public void WhenTheEstimatorCancelsLengthBasedAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(_lengthBasedAssembly, quantity, true);
    }

    [When(@"the estimator cancels take off")]
    public void WhenTheEstimatorCancelsTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(_countBasedTradeServiceContent, quantity, true);
    }

    [When(@"the estimator cancels the length based Trade Service item")]
    public void WhenTheEstimatorCancelsTheLengthBasedTradeServiceItem()
    {
      _contentSearchHelper.CancelTakeoffContent(_lengthBasedTradeService, quantity, true);
    }

    [When(@"the estimator choose to Take off a count based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffACountBasedCustomAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(_countBasedAssembly.Source, _countBasedAssembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(_countBasedAssembly, quantity, true);
    }

    [When(@"the estimator choose to Take off a length and count based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthAndCountBasedCustomAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLnCAssembliesContent.Source, naElecLnCAssembliesContent.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLnCAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to Take off a length based Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLnCAssemblies.Source, naElecLnCAssemblies.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLnCAssemblies, quantity, true);
    }

    [When(@"the estimator choose to Take off a length based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedCustomAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(_lengthBasedAssembly, quantity, true);
    }

    [When(@"the estimator choose to Take off a LnC Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALnCAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLnCAssemblies_.Source, naElecLnCAssemblies_.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLnCAssemblies_, quantity, true);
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

    [When(@"the estimator drillsdown and opens an assembly")]
    public void WhenTheEstimatorDrillsdownAndOpensAnAssembly()
    {
      _contentSearchHelper.DrilldownForAssembly();
    }

    [Then(@"the correct details are shown in the side panel")]
    public void ThenTheCorrectDetailsAreShownInTheSidePanel()
    {
      Assert.Equal(_contentSearchPage.ReturnTextForAssemblyDescription(), _contentSearchPage.ReturnTextForAssemblyName());
      _projectHelper.DeleteAllProjects();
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

    [When(@"the estimator searches for a count based assembly")]
    public void WhenTheEstimatorSearchesForACountBasedAssembly()
    {
      _contentSearchHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
    }

    [When(@"the estimator searches for a count based Trade Service")]
    public void WhenTheEstimatorSearchesForACountBasedTradeService()
    {
      _contentSearchHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
    }

    [When(@"the estimator searches for length and count based assembly")]
    public void WhenTheEstimatorSearchesForLengthAndCountBasedAssembly()
    {
      _contentSearchHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
    }

    [When(@"the estimator searches for length based assembly")]
    public void WhenTheEstimatorSearchesForLengthBasedAssembly()
    {
      _contentSearchHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
    }

    [When(@"the estimator searches for length based Trade Service")]
    public void WhenTheEstimatorSearchesForLengthBasedTradeService()
    {
      _contentSearchHelper.SearchContent(_lengthBasedTradeService, _scenarioRegionIndustry);
    }

    [When(@"the estimator searches for NA Mech count based Trade Service")]
    public void WhenTheEstimatorSearchesForNAMechCountBasedTradeService()
    {
      _contentSearchHelper.SearchContent(_naMechCountBasedMCAATradeServiceItem, _scenarioRegionIndustry);
    }

    [When(@"the estimator searches for NA Mech length based Trade Service")]
    public void WhenTheEstimatorSearchesForNAMechLengthBasedTradeService()
    {
      _contentSearchHelper.SearchContent(_naMechLengthBasedMCAATradeServiceItem, _scenarioRegionIndustry);
    }

    [Given(@"the estimator takeoff a count based Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemInFullscreen();
    }

    [Given(@"the estimator takeoff a length based Trade Service item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInFullscreen();
    }

    [Given(@"the estimator takeoff multiple instance count based trade service item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceCountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForContent(_countBasedTradeServiceContent.Source, _countBasedTradeServiceContent.CatalogNumber);
        _contentSearchHelper.TakeoffContent(_countBasedTradeServiceContent, quantity, true);
      }
    }

    [Given(@"the estimator takeoff multiple instance length based trade service item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceLengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForContent(_lengthBasedTradeService.Source, _lengthBasedTradeService.CatalogNumber);
        _contentSearchHelper.TakeoffContent(_lengthBasedTradeService, quantity, true);
      }
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Length only Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Count only Assembly item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyItemInGraphical();
    }

    [Given(@"the estimator navigate to summary page after takeoff Count only Assembly items in Graphical Estimates")]
    public void GivenTheEstimatorTakeoffCountOnlyAssemblyItemsInGraphicalEstimates()
    {
      _commonHelper.CommonStepsToTakeoffCountOnlyAssemblyItemsWithMultipleDrawingsAndNoDrawingInGraphical();

      _navigationMenuPage.ClickSummaryLink();
    }

    [Given(@"the estimator takeoff a Length only Assembly item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphical();
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyItemInGraphical();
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

    [Given(@"the estimator takeoff a Count only Assembly item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffACountOnlyAssemblyItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffACountOnlyAssemblyItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length only Assembly item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthOnlyAssemblyItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthOnlyAssemblyItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length and Count Assembly item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthAndCountAssemblyItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthAndCountAssemblyItemInGraphicalWithoutAnnotations();
    }

    [Given(@"the estimator takeoff a Length based Trade Service item in Graphical Takeoff without Annotations")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceItemInGraphicalTakeoffWithoutAnnotations()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemInGraphicalWithoutAnnotations();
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

    [Given(@"the estimator choose to take off a count based assembly")]
    public void GivenTheEstimatorChooseToTakeOffACountBasedAssembly()
    {
      _contentSearchHelper.SearchForAssembly(_countBasedAssembly.Source, _countBasedAssembly.SearchString);
      _contentSearchHelper.TakeoffContent(_countBasedAssembly, quantity, true);
    }

    [Given(@"the estimator choose to take off a length based assembly")]
    public void GivenTheEstimatorChooseToTakeOffALengthBasedAssembly()
    {
      _contentSearchHelper.SearchForAssembly(_lengthBasedAssembly.Source, _lengthBasedAssembly.SearchString);
      _contentSearchHelper.TakeoffContent(_lengthBasedAssembly, quantity, true);
    }

    [Given(@"the estimator choose to take off a length and count based assembly")]
    public void GivenTheEstimatorChooseToTakeOffALengthAndCountBasedAssembly()
    {
      _contentSearchHelper.SearchForAssembly(_lengthAndCountBasedAssembly.Source, _lengthAndCountBasedAssembly.SearchString);
      _contentSearchHelper.TakeoffContent(_lengthAndCountBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the count based assembly content")]
    public void WhenTheEstimatorTakesOffTheCountBasedAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(_countBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the length and count based assembly content")]
    public void WhenTheEstimatorTakesOffTheLengthAndCountBasedAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(_lengthAndCountBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the length based assembly content")]
    public void WhenTheEstimatorTakesOffTheLengthBasedAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(_lengthBasedAssembly, quantity, true);
    }

    [When(@"the estimator takes off the length based Trade Service content")]
    public void WhenTheEstimatorTakesOffTheLengthBasedTradeServiceContent()
    {
      _contentSearchHelper.TakeoffContent(_lengthBasedTradeService, quantity, true);
    }

    [When(@"the estimator takes off the NA Mech count based Trade Service content")]
    public void WhenTheEstimatorTakesOffTheNAMechCountBasedTradeServiceContent()
    {
      _contentSearchHelper.TakeoffContent(_naMechCountBasedMCAATradeServiceItem, quantity, true, _scenarioRegionIndustry);
    }

    [When(@"the estimator takes off the NA Mech length based Trade Service content")]
    public void WhenTheEstimatorTakesOffTheNAMechLengthBasedTradeServiceContent()
    {
      _contentSearchHelper.TakeoffContent(_naMechLengthBasedMCAATradeServiceItem, quantity, true, _scenarioRegionIndustry);
    }

    [When(@"the estimator take off the item")]
    [When(@"the estimator takes off the Trade Service content")]
    public void WhenTheEstimatorTakesOffTheTradeServiceContent()
    {
      _contentSearchHelper.TakeoffContent(_countBasedTradeServiceContent, quantity, true);
    }

    [When(@"the estimator cancels assembly take off")]
    public void WhenTheUserCancelsAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(quantity, true);
    }

    [Given(@"the estimator takeoff no size trade service item")]
    public void GivenTheEstimatorTakeoffNoSizeTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForContent(_naElecNoSize.Source, _naElecNoSize.CatalogNumber);
        _contentSearchHelper.TakeoffContent(_naElecNoSize, _naElecNoSize.Quantity, true);
      }
    }

    private void AssertHelper(EstimateLineItemData contentIndustry)
    {
      Assert.Equal(contentIndustry.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));

      Assert.Equal(contentIndustry.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));

      if (contentIndustry != chContent)
      {
        Assert.Equal(contentIndustry.Size, _auditTrailPage.ReturnTextForSize(index));
      }

      Assert.Equal(contentIndustry.WorkBreakdown, _auditTrailPage.ReturnTextForWorkBreakdown(index));

      Assert.Equal(contentIndustry.Drawing, _auditTrailPage.ReturnTextForDrawing(index));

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

    [Given(@"the estimator takeoff multiple instance NA Mech count based trade service item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceNAMechCountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForContent(_naMechCountBasedTradeServiceItem.Source, _naMechCountBasedTradeServiceItem.SearchString);
        _contentSearchHelper.TakeoffContent(_naMechCountBasedTradeServiceItem, _naMechCountBasedTradeServiceItem.Quantity, true, _scenarioRegionIndustry);
      }
    }

    [Given(@"the estimator takeoff multiple instance NA Mech length based trade service item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceNAMechLengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForContent(_naMechLengthBasedTradeServiceItem.Source, _naMechLengthBasedTradeServiceItem.SearchString);
        _contentSearchHelper.TakeoffContent(_naMechLengthBasedTradeServiceItem, _naMechLengthBasedTradeServiceItem.Quantity, true, _scenarioRegionIndustry);
      }
    }

    [When(@"the estimator searches for count based Trade Service using the drilldown search")]
    public void WhenTheEstimatorSearchesForCountBasedTradeServiceUsingTheDrilldownSearch()
    {
      _contentSearchHelper.DrilldownForTradeService();
    }

    [Then(@"the Takeoff Panel Grid contains correct count based Trade Service item details")]
    public void ThenTheTakeoffPanelGridContainsCorrectCountBasedTradeServiceItemDetails()
    {
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      AssertHelperforDrilldown(naElecdrilldownitem);
      _contentSearchPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _projectHelper.DeleteAllProjects();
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
