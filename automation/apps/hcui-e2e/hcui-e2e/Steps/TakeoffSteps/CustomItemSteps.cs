using hcui_e2e.Helper.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData;
using System.Collections;
using System.Linq;
using System.Threading;
using TechTalk.SpecFlow;
using TechTalk.SpecFlow.Assist;
using Xunit;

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
    public string ScenarioRegionIndustry;
    public CustomItemSteps(ScenarioContext scenarioContext, TakeoffOptionsPage takeoffOptionsPage, CustomItemHelper customItemHelper, AuditTrailPage auditTrailPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage, CustomItemPage customItemPage)
    {
      _scenarioContext = scenarioContext;
      _takeoffOptionsPage = takeoffOptionsPage;
      _customItemHelper = customItemHelper;
      _auditTrailPage = auditTrailPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _customItemPage = customItemPage;
    }
    [Given(@"the estimator has selected to continue without drawing")]
    public void GivenTheEstimatorHasSelectedToContinueWithoutDrawing()
    {
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    [When(@"the estimator creates and commits custom items with following data:")]
    public void WhenTheEstimatorCreatesAndCommitsACustomItemWithFollowingData(Table table)
    {
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _auditTrailPage.ClickCustomItemsLink();
      var customItems = table.CreateSet<CustomItems>();
      foreach (var customItem in customItems)
      {
        _customItemHelper.CreateAndCommitCustomItem(ScenarioRegionIndustry, customItem.itemDescription, customItem.catalogueNumber, customItem.itemIs, customItem.quantity,  customItem.sizeOne, customItem.sizeTwo, customItem.sizeThree, customItem.itemType, customItem.manufacturer, customItem.price, customItem.labor);
      }
    }

    [Then(@"the custom item is created")]
    public void ThenTheCustomItemIsCreated()
    {
      Thread.Sleep(2000);                           //HON-16964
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
