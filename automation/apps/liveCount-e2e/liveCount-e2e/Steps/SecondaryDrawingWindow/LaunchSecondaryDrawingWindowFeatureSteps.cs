using liveCount_e2e.Helper;
using liveCount_e2e.TestData;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.SecondaryDrawingWindow
{
  [Binding]
  public class LaunchSecondaryDrawingWindowFeatureSteps
  {
    #region Data

    //Coordinate Data
    private CanvasDrawings detachedDrawingName1 = JsonConvert.DeserializeObject<List<CanvasDrawings>>(File.ReadAllText(@"TestData/CanvasDrawings.json"))[0];

    #endregion Data

    #region Private Variables

    private ActionsHelper _actionsHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LaunchSecondaryDrawingWindowFeatureSteps
     (
     CanvasDrawingDropdownPage canvasDrawingDropdownPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper,
     ActionsHelper actionsHelper
     )
    {
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _secondaryDrawingWindowHelper = secondaryDrawingWindowHelper;
      _waitHelper = waitHelper;
      _actionsHelper = actionsHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the detached drawing name in dropdown")]
    public void ThenTheEstimatorValidatesTheDetachedDrawingNameInDropdown()
    {
      Assert.Equal(detachedDrawingName1.singlePageDrawing, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
      //_secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
    }

    [Then(@"the estimator validates the detached drawing name in the canvas left hand panel drawing list")]
    public void ThenTheEstimatorValidatesTheDetachedDrawingNameInTheCanvasLeftHandPanelDrawingList()
    {
      _canvasLeftHandNavigationToolbarPage.ClickCanvasDrawingsList();
      _canvasLeftHandNavigationToolbarPage.WaitUntilVisibilityOfLeftHandDrawingList();
      Assert.Equal(detachedDrawingName1.singlePageDrawing, _canvasLeftHandNavigationToolbarPage.ReturnTextCanvasDrawingListDrawingName(0));
      //_secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
    }

    [Then(@"the estimator validates the url of the secondary drawing window")]
    public void ThenTheEstimatorValidatesTheUrlOfTheSecondaryDrawingWindow()
    {
      _waitHelper.WaitUntilUrlContains("drawing-viewer");
    }

    [When(@"the estimator launches a secondary drawing window from the canvas drawing dropdown")]
    public void WhenTheEstimatorLaunchesASecondaryDrawingWindowFromTheCanvasDrawingDropdown()
    {
      string currentUrl = _actionsHelper.GetUrl();
      if (!currentUrl.Contains("/graphical-takeoff"))
      {
        _canvasSetupHelper.LaunchCanvasSetActualSize();
      }
      //_secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromCanvasDrawingDropdown(0);
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromCanvasDrawingDropdown();
    }

    [When(@"the estimator launches a secondary drawing window from the canvas left hand panel drawing list")]
    public void WhenTheEstimatorLaunchesASecondaryDrawingWindowFromTheCanvasLeftHandPanelDrawingList()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _secondaryDrawingWindowHelper.LaunchSecondaryDrawingWindowByIndexFromLeftHandNavigationPanelDrawingList(0);
    }

    [When(@"the estimator switches focus to secondary drawing window")]
    public void WhenTheEstimatorSwitchesFocusToSecondaryDrawingWindow()
    {
      _secondaryDrawingWindowHelper.SwitchToSecondaryDrawingWindowTab(1);
    }
  }
}
