using hcui_e2e.Helpers.AssertHelper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeoffSteps
{
  [Binding]
  public class CustomItemSteps
  {
    private AssertHelper _assertHelper;
    private AuditTrailHelper _auditTrailHelper;
    private AuditTrailPage _auditTrailPage;
    private CommonHelper _commonHelper;
    private ContentSearchPage _contentSearchPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private CustomItemsData _customCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    private CustomItemHelper _customItemHelper;
    private CustomItemPage _customItemPage;
    private CustomItemsData _customLengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private TakeoffPage _takeoffPage;

    public CustomItemSteps(AssertHelper assertHelper, ScenarioContext scenarioContext, CommonHelper commonHelper, CustomItemPage customItemPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      TakeoffOptionsPage takeoffOptionsPage, TakeoffPage takeoffPage, AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, Spinners spinner)
    {
      _assertHelper = assertHelper;
      _auditTrailHelper = auditTrailHelper;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemHelper = customItemHelper;
      _customItemPage = customItemPage;
      _projectHelper = projectHelper;
      _commonHelper = commonHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
      _takeoffOptionsPage = takeoffOptionsPage;
      _takeoffPage = takeoffPage;
    }

    [Given(@"the estimator creates a count based Custom item")]
    public void GivenTheEstimatorCreatesACountBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorCreatesAndCommitsACountCustomItem();
    }

    [Given(@"the estimator creates a length based Custom item")]
    public void GivenTheEstimatorCreatesALengthBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorCreatesAndCommitsALengthCustomItem();
    }

    [Given(@"the estimator has Create and Takeoff Custom Item slider open")]
    public void GivenTheEstimatorHasCreateAndTakeoffCustomItemSliderOpen()
    {
      _customItemHelper.OpenCreateAndTakeoffCustomItemSlider();
    }

    [Given(@"the estimator has selected to continue without drawing")]
    public void GivenTheEstimatorHasSelectedToContinueWithoutDrawing()
    {
      _takeoffOptionsPage.WaitForPageLoad();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _takeoffPage.WaitForURLToContainEstimateTakeoff();
    }

    [Then(@"the count based custom item is created and displayed in custom item grid")]
    public void ThenTheCountBasedCustomItemIsCreatedAndDisplayedInCustomItemGrid()
    {
      _customItemHelper.CheckCustomItemInCustomItemGrid(_scenarioRegionIndustry, _customCountItem, 0);
    }

    [Then(@"the count based custom item is displayed in audit trail grid")]
    public void ThenTheCountBasedCustomItemIsDisplayedInAuditTrailGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customCountItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item is displayed in audit trail grid")]
    public void ThenTheCustomItemIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customCountItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the custom item slider is closed")]
    public void ThenTheCustomItemSliderIsClosed()
    {
      Assert.True(_customItemPage.IsCreateItemButtonDisplayed());
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom Length Based Item is displayed in audit trail grid")]
    public void ThenTheCustomLengthBasedItemIsDisplayedInAuditTrailGrid()
    {
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customLengthItem, 1);
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based custom item is created and displayed in custom item grid")]
    public void ThenTheLengthBasedCustomItemIsCreatedAndDisplayedInCustomItemGrid()
    {
      _customItemHelper.CheckCustomItemInCustomItemGrid(_scenarioRegionIndustry, _customLengthItem, 0);
    }

    [Then(@"the length based custom item is displayed in audit trail grid")]
    public void ThenTheLengthBasedCustomItemIsDisplayedInAuditTrailGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, _customLengthItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels the creation of custom item")]
    public void WhenTheEstimatorCancelsTheCreationOfCustomItem()
    {
      _createAndTakeoffItemSliderPage.ClickCancelButton();
    }

    [When(@"the estimator creates and commits a count based custom item")]
    public void WhenTheEstimatorCreatesAndCommitsACountBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorCreatesAndCommitsACountCustomItem();
    }

    [When(@"the estimator creates and commits a count custom item")]
    public void WhenTheEstimatorCreatesAndCommitsACountCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customCountItem);
    }

    [When(@"the estimator creates and commits a length based custom item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthBasedCustomItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorCreatesAndCommitsALengthCustomItem();
    }

    [When(@"the estimator creates and commits a length custom item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customLengthItem);
    }
  }
}
