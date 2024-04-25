using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Arrow.BasicDraw
{
  [Binding]
  public class BasicDrawArrowAnnotationFeatureSteps
  {
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates Data

    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _expectedAnnotationType;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawArrowAnnotationFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     LC_AssertHelper assertHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
      _defaultStyleData = common[15];
      _customStyleData = common[16];
      _expectedAnnotationType = common[2];
    }

    #endregion Constructor

    [Then(@"the estimator validates the annotation is locked via the context menu")]
    public void ThenTheEstimatorValidatesTheAnnotationIsLockedViaTheContextMenu()
    {
      _canvasContextMenuHelper.LaunchContextMenu(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    [Then(@"the estimator validates the arrow annotation drawn")]
    public void ThenTheEstimatorValidatesTheArrowAnnotationDrawn()
    {
      _waitHelper.PowerNap("large");
      _assertHelper.CanvasStylePropertiesAssertHelper(_expectedStyleData);
      _assertHelper.AnnotationTypeAssertHelper(_expectedAnnotationType);
    }

    [When(@"the estimator draws a arrow annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAArrowAnnotationOnCustomLayerWithCustomStyle()
    {
      _expectedStyleData = _customStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      DrawArrowAnnotation();
    }

    [When(@"the estimator draws a arrow annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAArrowAnnotationOnDefaultLayerWithDefaultStyle()
    {
      _expectedStyleData = _defaultStyleData;

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawArrowAnnotation();
    }

    [When(@"the estimator locks the arrow annotation via the context menu")]
    public void WhenTheEstimatorLocksTheArrowAnnotationViaTheContextMenu()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      DrawArrowAnnotation();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }

    [When(@"the estimator selects the arrow annotation")]
    public void WhenTheEstimatorSelectsTheArrowAnnotation()
    {
      int[] xyCoords = { xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    private void DrawArrowAnnotation()
    {
      int[] xyCoords =
      {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Arrow", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
