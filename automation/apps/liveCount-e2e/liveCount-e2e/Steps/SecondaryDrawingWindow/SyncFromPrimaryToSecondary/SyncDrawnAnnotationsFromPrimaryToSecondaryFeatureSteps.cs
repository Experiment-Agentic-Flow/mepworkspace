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
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    #endregion Private Variables

    #region Constructor

    public SyncDrawnAnnotationsFromPrimaryToSecondaryFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the context menu is shown on detached window for synced annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedAnnotation()
    {
      Thread.Sleep(3000);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(150, 105);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
    }
  }
}
