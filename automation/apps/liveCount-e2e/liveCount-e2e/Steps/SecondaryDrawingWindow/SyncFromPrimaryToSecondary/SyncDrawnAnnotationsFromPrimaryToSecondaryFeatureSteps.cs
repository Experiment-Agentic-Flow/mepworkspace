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
      SelectAnnotationOnDetachedAtx150y105();
    }

    [Then(@"the estimator validates the context menu is shown on detached window for synced dimension annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedDimensionAnnotation()
    {
      SelectAnnotationOnDetachedAtx85y85();
    }

    [Then(@"the estimator validates the context menu is shown on detached window for synced freehand highlighter annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedFreehandHighlighterAnnotation()
    {
      SelectAnnotationOnDetachedAtx85y85();
    }

    [Then(@"the estimator validates the context menu is shown on detached window for synced line highlighter annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedLineHighlighterAnnotation()
    {
      SelectAnnotationOnDetachedAtx85y85();
    }

    [Then(@"the estimator validates the context menu is shown on detached window for synced note annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedNoteAnnotation()
    {
      SelectAnnotationOnDetachedAtx85y85();
    }

    [Then(@"the estimator validates the context menu is shown on detached window for synced unlinked length annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedUnlinkedLengthAnnotation()
    {
      SelectAnnotationOnDetachedAtx85y85();
    }

    [Then(@"the estimator validates the context menu is shown on detached window for synced unlinked manual count annotation")]
    public void ThenTheEstimatorValidatesTheContextMenuIsShownOnDetachedWindowForSyncedUnlinkedManualCountAnnotation()
    {
      SelectAnnotationOnDetachedAtx85y85();
    }

    private void SelectAnnotationOnDetachedAtx150y105()
    {
      Thread.Sleep(3000);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(85, 85);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
    }

    private void SelectAnnotationOnDetachedAtx85y85()
    {
      Thread.Sleep(3000);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(85, 85);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
    }
  }
}
