using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.FreehandHighlighter.BasicDraw
{
  [Binding]
  internal class BasicDrawFreehandHighlighterFeatureSteps
  {
    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData customStyleLayer = common[16];
    private CommonAnnotationData defaultStyleLayer = common[15];
    private CommonAnnotationData type = common[6];
    private CommonAnnotationData user = common[0];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Private Variables

    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Constructor

    public BasicDrawFreehandHighlighterFeatureSteps
     (
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the freehand highlighter annotation drawn on custom layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFreehandHighlighterAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(customStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(customStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(customStyleLayer.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [Then(@"the estimator validates the freehand highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFreehandHighlighterAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      // commented out assert below until defect is fixed HON-24314 is fixed
      //Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }

    [When(@"the estimator draws a freehand highlighter annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("FreehandHighlighter", "ClickAndDrag", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a freehand highlighter annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAFreehandHighlighterAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord,
        xy300CanvasCoordinates.xCoord,xy85CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("FreehandHighlighter", "ClickAndDrag", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator locks the freehand highlighter annotation via the context menu")]
    public void WhenTheEstimatorLocksTheFreehandHighlighterAnnotationViaTheContextMenu()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy85CanvasCoordinates.xCoord, xy300CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("FreehandHighlighter", "ClickAndDrag", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasContextMenuHelper.RightClickXyCoordClickContextMenuOption(xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord, "lock");
    }
  }
}
