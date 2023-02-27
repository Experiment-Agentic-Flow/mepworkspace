using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData;
using System.Collections;
using System.Linq;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;
using hcui_e2e.Helper.CustomItemHelper;
using hcui_e2e.Pages.Takeoff;
using Xunit.Abstractions;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.project.Helper;
using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Helpers.Contacts;
using hcui_e2e.Pages.Contacts;
using MEP.automation.core.Pages;
using System.Runtime.CompilerServices;

namespace hcui_e2e.Steps.TakeoffSteps
{
  [Binding]
  public class CustomItemSteps
  {
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private CustomItemPage _customItemPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private TakeoffPage _takeoffPage;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private CustomItemHelper _customItemHelper;
    private AuditTrailHelper _auditTrailHelper;
    private Spinners _spinner;

    CustomItemsData _customLengthItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[0];
    CustomItemsData _customCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    
    public CustomItemSteps(ScenarioContext scenarioContext, CustomItemPage customItemPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      TakeoffOptionsPage takeoffOptionsPage, TakeoffPage takeoffPage, AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, Spinners spinner)
    {
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _customItemPage = customItemPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _takeoffOptionsPage = takeoffOptionsPage;
      _takeoffPage = takeoffPage;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _customItemHelper = customItemHelper;
      _auditTrailHelper = auditTrailHelper;
      _spinner = spinner;
    }

    [Given(@"the estimator has selected to continue without drawing")]
    public void GivenTheEstimatorHasSelectedToContinueWithoutDrawing()
    {
      _takeoffOptionsPage.WaitForPageLoad();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
      _spinner.WaitForBigBlueSpinnerSpinnerToBeInvisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _takeoffPage.WaitForURLToContainEstimateTakeoff();
    }

    [When(@"the estimator creates and commits a count custom item")]
    public void WhenTheEstimatorCreatesAndCommitsACountCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink(); 
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customCountItem.itemDescription, _customCountItem.catalogueNumber, _customCountItem.itemIs, _customCountItem.quantity, _customCountItem.sizeOne, _customCountItem.sizeTwo, _customCountItem.sizeThree, _customCountItem.itemType, _customCountItem.manufacturer, _customCountItem.price, _customCountItem.labor);
    }

    [When(@"the estimator creates and commits a length custom item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthCustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customLengthItem.itemDescription, _customLengthItem.catalogueNumber, _customLengthItem.itemIs, _customLengthItem.quantity, _customLengthItem.sizeOne, _customLengthItem.sizeTwo, _customLengthItem.sizeThree, _customLengthItem.itemType, _customLengthItem.manufacturer, _customLengthItem.price, _customLengthItem.labor);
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
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _customCountItem, 0);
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
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _customLengthItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [Given(@"the estimator has Create and Commit Custom Item slider open")]
    public void GivenTheEstimatorHasCreateAndCommitCustomItemSliderOpen()
    {
      _customItemHelper.OpenCreateAndCommitCustomItemSlider();
    }

    [When(@"the estimator cancels the creation of custom item")]
    public void WhenTheEstimatorCancelsTheCreationOfCustomItem()
    {
      _createAndTakeoffItemSliderPage.ClickCancelButton();
    }

    [Then(@"the custom item slider is closed")]
    public void ThenTheCustomItemSliderIsClosed()
    {
      Assert.True(_customItemPage.IsCreateItemButtonDisplayed());
      _projectHelper.DeleteAllProjects();
    }
  }
}
