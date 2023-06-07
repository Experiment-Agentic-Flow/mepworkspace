using liveCount_e2e.Helper;
using liveCount_e2e.TestData.FreehandHighlighter;
using MEP.automation.core.Helpers;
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
  class BasicDrawFreehandHighlighterFeatureSteps
  {
    #region Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    Common annotationPropertiesFreehandHighlighter = JsonConvert.DeserializeObject<List<Common>>(File.ReadAllText(@"TestData/FreehandHighlighter/Common.json"))[0];
    #endregion

    #region Private Variables
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    private WaitHelper _waitHelper;
    #endregion

    #region Constructor
    public BasicDrawFreehandHighlighterFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
    }
    #endregion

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

    [Then(@"the estimator validates the freehand highlighter annotation drawn on default layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFreehandHighlighterAnnotationDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(annotationPropertiesFreehandHighlighter.defaultStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesFreehandHighlighter.defaultLayer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(annotationPropertiesFreehandHighlighter.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(annotationPropertiesFreehandHighlighter.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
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

    [Then(@"the estimator validates the freehand highlighter annotation drawn on custom layer and style via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheFreehandHighlighterAnnotationDrawnOnCustomLayerAndStyleViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(annotationPropertiesFreehandHighlighter.customStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(annotationPropertiesFreehandHighlighter.customLayer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(annotationPropertiesFreehandHighlighter.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(annotationPropertiesFreehandHighlighter.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }



  }
}
