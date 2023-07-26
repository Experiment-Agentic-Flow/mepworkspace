using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.DrawingCompare.Common;
using MEP.automation.core.Helpers;
using MEP.automation.drawingCompare.Helper;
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
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    private CanvasDrawingDropdownHelper _canvasDrawingDropdownHelper;

    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    private CanvasSetupHelper _canvasSetupHelper;

    private DrawingCompareHelper _drawingCompareHelper;

    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    private WaitHelper _waitHelper;

    //Annotation Properties Data - Common
    private DrawingCompareCommon drawingCompareCommon = JsonConvert.DeserializeObject<List<DrawingCompareCommon>>(File.ReadAllText(@"TestData/DrawingCompare/Common/Common.json"))[0];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public AutoAlignmentFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasDrawingDropdownPage canvasDrawingDropdownPage,
    CanvasDrawingDropdownHelper canvasDrawingDropdownHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    CanvasSetupHelper canvasSetupHelper,
    DrawingCompareHelper drawingCompareHelper,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasDrawingDropdownHelper = canvasDrawingDropdownHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _drawingCompareHelper = drawingCompareHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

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

    [When(@"the estimator performs a drawing compare with auto alignment")]
    public void WhenTheEstimatorPerformsADrawingCompareWithAutoAlignment()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _drawingCompareHelper.PerformBasicDrawingCompareAutoManualAlignment("autoAlignment");
    }

    [When(@"the estimator selects the annotation on resulting compare to drawing")]
    public void WhenTheEstimatorSelectsTheAnnotationOnResultingCompareToDrawing()
    {
      int[] xyCoords = { 85, 85 };
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
