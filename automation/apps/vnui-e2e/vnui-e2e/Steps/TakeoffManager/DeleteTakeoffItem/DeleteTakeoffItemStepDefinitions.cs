using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using TechTalk.SpecFlow;
using vnui_e2e.Helper.TakeoffManager;
using vnui_e2e.Models;
using vnui_e2e.Pages.TakeoffManager;
using Xunit;

namespace vnui_e2e.Steps.TakeoffManager.DeleteTakeoffItem
{
  [Binding]
  public class DeleteTakeoffItemStepDefinitions
  {
    private CanvasToasterPage _canvasToasterPage;
    private ScenarioContext _scenarioContext;
    private Spinners _spinners;
    private TakeoffHelper _takeoffHelper;
    private TakeoffItemDto? _takeoffItemDataJson;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;
    private CanvasToasterMessages deleteTakeoffItemToastMessage = JsonConvert.DeserializeObject<List<CanvasToasterMessages>>(File.ReadAllText(@"TestData/CanvasToasterMessages.json"))[3];

    public DeleteTakeoffItemStepDefinitions(
      TakeoffManagerTablePage takeoffManagerTablePage,
      Spinners spinners,
      WaitHelper waitHelper,
      ScenarioContext scenarioContext,
      TakeoffHelper takeoffHelper,
      CanvasToasterPage canvasToasterPage)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _spinners = spinners;
      _waitHelper = waitHelper;
      _scenarioContext = scenarioContext;
      _takeoffHelper = takeoffHelper;
      _canvasToasterPage = canvasToasterPage;

      _takeoffItemDataJson = JsonConvert.DeserializeObject<TakeoffItemDto>(File.ReadAllText(@"../../../TestData/AddTakeoffItem/AddNewTakeoffItemData.json"));
    }

    [Given(@"the estimator has added a new Takeoff Item")]
    public void GivenTheEstimatorHasAddedANewTakeoffItem()
    {
      if (_takeoffItemDataJson != null)
      {
        _takeoffHelper.AddNewTakeoffItem(_takeoffItemDataJson);
      }
    }

    [Then(@"the delete confirmation toast should be displayed")]
    public void ThenTheDeleteConfirmationToastShouldBeDisplayed()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(deleteTakeoffItemToastMessage.toasterMessage, _canvasToasterPage.ReturnTextToasterMessageBox());
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

    [Then(@"the Takeoff Manager Table should not contain the deleted item")]
    public void ThenTheTakeoffManagerTableShouldNotContainTheDeletedItem()
    {
      Assert.DoesNotContain(_scenarioContext["takeoffItemDescription"], _takeoffManagerTablePage.ReturnListOfTakeoffItemDescription());
    }

    [When(@"clicks the delete button")]
    public void WhenClicksTheDeleteButton()
    {
      _takeoffManagerTablePage.ClickDeleteButton();
    }

    [When(@"the estimator selects an item in the Takeoff Manager Table")]
    public void WhenTheEstimatorSelectsAnItemInTheTakeoffManagerTable()
    {
      _scenarioContext["takeoffItemDescription"] = _takeoffManagerTablePage.ReturnTakeoffItemDescriptionByIndex(0);
      _takeoffManagerTablePage.SelectFirstItemInTheTakeoffManagerTable();
    }
  }
}
