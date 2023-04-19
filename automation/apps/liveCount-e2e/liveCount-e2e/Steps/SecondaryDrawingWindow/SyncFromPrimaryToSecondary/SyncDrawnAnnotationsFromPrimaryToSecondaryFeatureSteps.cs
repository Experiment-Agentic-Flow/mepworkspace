using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.SecondaryDrawingWindow.SyncFromPrimaryToSecondary
{
  [Binding]
  public class SyncDrawnAnnotationsFromPrimaryToSecondaryFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    #region Private Variables
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private SecondaryDrawingWindowHelper _secondaryDrawingWindowHelper;
    private WaitHelper _waitHelper;
    #endregion

    #region Constructor
    public SyncDrawnAnnotationsFromPrimaryToSecondaryFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     SecondaryDrawingWindowHelper secondaryDrawingWindowHelper,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _secondaryDrawingWindowHelper = secondaryDrawingWindowHelper;
      _waitHelper = waitHelper;
    }
    #endregion

    [Then(@"the estimator validates the context menu is shown on detached window for synced annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedAnnotation()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        //end xy
        xy85CanvasCoordinates.yCoord,
     
      };
      Thread.Sleep(3000);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(100, 100);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
      _secondaryDrawingWindowHelper.CloseOpenSecondaryDrawingTabs();
    }
  }
}
