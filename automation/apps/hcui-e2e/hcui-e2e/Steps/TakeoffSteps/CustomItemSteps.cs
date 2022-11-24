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

namespace hcui_e2e.Steps.TakeoffSteps
{
  [Binding]
  public class CustomItemSteps
  {
    private TakeoffOptionsPage _takeoffOptionsPage;
    private CustomItemHelper _customItemHelper;
    private AuditTrailPage _auditTrailPage;
    private ScenarioContext _scenarioContext;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private CustomItemPage _customItemPage;
    private TakeoffPage _takeoffPage;
    public string ScenarioRegionIndustry;
    CustomItem _customLengthItem = JsonConvert.DeserializeObject<List<CustomItem>>(File.ReadAllText(@"TestData/CustomItems.json"))[0];
    CustomItem _customCountItem = JsonConvert.DeserializeObject<List<CustomItem>>(File.ReadAllText(@"TestData/CustomItems.json"))[1];

    public CustomItemSteps(ScenarioContext scenarioContext, TakeoffOptionsPage takeoffOptionsPage, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, CustomItemPage customItemPage, TakeoffPage takeoffPage)
    {
      _scenarioContext = scenarioContext;
      _takeoffOptionsPage = takeoffOptionsPage;
      _customItemHelper = customItemHelper;
      _auditTrailPage = auditTrailPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
      _takeoffPage = takeoffPage;
    }
    [Given(@"the estimator has selected to continue without drawing")]
    public void GivenTheEstimatorHasSelectedToContinueWithoutDrawing()
    {
      _takeoffOptionsPage.WaitForPageLoad();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
      _takeoffPage.WaitForSpinnerLoad();
    }

    [When(@"the estimator creates and commits a count custom item")]
    public void WhenTheEstimatorCreatesAndCommitsACountCustomItem()
    {
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _auditTrailPage.ClickCustomItemsLink();
      
      _customItemHelper.CreateAndCommitCustomItem(ScenarioRegionIndustry, _customCountItem.itemDescription, _customCountItem.catalogueNumber, _customCountItem.itemIs, _customCountItem.quantity, _customCountItem.sizeOne, _customCountItem.sizeTwo, _customCountItem.sizeThree, _customCountItem.itemType, _customCountItem.manufacturer, _customCountItem.price, _customCountItem.labor);
    }

    [When(@"the estimator creates and commits a length custom item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthCustomItem()
    {
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(ScenarioRegionIndustry, _customLengthItem.itemDescription, _customLengthItem.catalogueNumber, _customLengthItem.itemIs, _customLengthItem.quantity, _customLengthItem.sizeOne, _customLengthItem.sizeTwo, _customLengthItem.sizeThree, _customLengthItem.itemType, _customLengthItem.manufacturer, _customLengthItem.price, _customLengthItem.labor);
    }

    [Then(@"the custom item is created")]
    public void ThenTheCustomItemIsCreated()
    {
      Assert.False(_createAndTakeoffItemSliderPage.IsCustomItemPanelDisplayed());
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
      Assert.False(_createAndTakeoffItemSliderPage.IsCustomItemPanelDisplayed());
    }
  }
}
