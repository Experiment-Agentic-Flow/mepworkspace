using liveCount_e2e.Helper;
using liveCount_e2e.TestData.DrawingCompare.Common;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingCompare
{
  [Binding]
  internal class AutoAlignmentFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private DrawingCompareHelper _drawingCompareHelper;
    private DrawingComparePage _drawingComparePage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private DrawingCompareCommon drawingCompareCommon = JsonConvert.DeserializeObject<List<DrawingCompareCommon>>(File.ReadAllText(@"TestData/DrawingCompare/Common/Common.json"))[0];
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    #endregion Data

    #region Constructor

    public AutoAlignmentFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    CanvasSetupHelper canvasSetupHelper,
    DrawingCompareHelper drawingCompareHelper,
    DrawingComparePage drawingComparePage,
    WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _drawingComparePage = drawingComparePage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator selects the annotation on old drawing revision")]
    public void ThenTheEstimatorSelectsTheAnnotationOnOldDrawingRevision()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord
      };
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [Then(@"the estimator switches to the first drawing used in compare")]
    public void ThenTheEstimatorSwitchesToTheFirstDrawingUsedInCompare()
    {
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
    }

    [Then(@"the estimator validates the first drawing used in compare obtains _old prefix")]
    public void ThenTheEstimatorValidatesTheFirstDrawingUsedInCompareObtains_OldPrefix()
    {
      _canvasDrawingDropdownHelper.ExpandCanvasDrawingDropdownSelectDrawingByindex(0);
      Assert.Equal(drawingCompareCommon.oldDrawingName, _canvasDrawingDropdownPage.GetTextActiveDrawingName());
    }

    [Then(@"the estimator validates the saved overlay is created")]
    public void ThenTheEstimatorValidatesTheSavedOverlayIsCreated()
    {
      Assert.Equal("Warning, all existing and new annotations are associated with the active drawing and not the drawing overlay", _drawingComparePage.ReturnTextSavedOverlayWarningText());
      Assert.Equal("MultiPageDrawing1 vs. MultiPageDrawing2", _drawingComparePage.ReturnTextSavedOverlayName());
      Assert.Equal("MultiPageDrawing2", _drawingComparePage.ReturnTextOverlayDrawingName(0));
      Assert.Equal("MultiPageDrawing1_OLD", _drawingComparePage.ReturnTextOverlayDrawingName(1));
    }

    [When(@"estimator views the side panel after completing a drawing compare with auto alignment")]
    public void WhenEstimatorViewsTheSidePanelAfterCompletingADrawingCompareWithAutoAlignment()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment");
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickViewSavedOverlayButton();
      _waitHelper.PowerNap("large");
    }

    [When(@"the estimator performs a drawing compare with auto alignment")]
    public void WhenTheEstimatorPerformsADrawingCompareWithAutoAlignment()
    {
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment");
    }

    [When(@"the estimator selects the annotation on resulting compare to drawing")]
    public void WhenTheEstimatorSelectsTheAnnotationOnResultingCompareToDrawing()
    {
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }
  }
}
