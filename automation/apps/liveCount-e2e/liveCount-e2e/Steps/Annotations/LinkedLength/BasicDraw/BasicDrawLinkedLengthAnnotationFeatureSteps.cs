using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using Newtonsoft.Json;
using System.IO;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;
using System.Threading;
using liveCount_e2e.TestData.GeneralDrawData;

namespace liveCount_e2e.Steps.Annotations.Linked_Length.Basic_Draw
{
  [Binding]
  class BasicDrawLinkedLengthAnnotationFeatureSteps
  {
 
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private UserSettingsPage _userSettingsPage;
    private WaitHelper _waitHelper;

    public BasicDrawLinkedLengthAnnotationFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerpage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      SettingsStyleHelper settingsStyleHelper,
      UserSettingsPage userSettingsPage,
      WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _userSettingsPage = userSettingsPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws one segment linked length annotation on default layer with default style")]
    [Given(@"the estimator draws one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked one segment length Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the linked one segment on compare to drawing for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheLinkedOneSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      BasicDrawLinkedLengthData expectedBasicLinkedLengthData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedDefaultLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalSegmentsDrawOneSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalCountDrawOneSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedBasicLinkedLengthData.TotalLengthDrawOneSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked three segment length Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedThreeSegmentLengthAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      BasicDrawLinkedLengthData expectedBasicLinkedLengthData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedDefaultLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalSegmentsDrawThreeSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalCountDrawThreeSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedBasicLinkedLengthData.TotalLengthDrawThreeSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [When(@"the estimator draws a one segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAOneSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy200CanvasCoordinates.xCoord,
        xy200CanvasCoordinates.yCoord
      };
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked one segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedOneSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();

      BasicDrawLinkedLengthData expectedBasicLinkedLengthData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedCustomData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedCustomData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedCustomData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedCustomData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedDefaultLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalSegmentsDrawOneSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalCountDrawOneSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedBasicLinkedLengthData.TotalLengthDrawOneSegment, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [When(@"the estimator draws a three segment linked length annotation on custom layer with custom style")]
    public void WhenTheEstimatorDrawsAThreeSegmentLinkedLengthAnnotationOnCustomLayerWithCustomStyle()
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy100CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy250CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
      _canvasLayerHelper.SelectLayerByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();

    }

    [Then(@"the estimator validates the linked three segment length drawn on custom layer and style on the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedThreeSegmentLengthDrawnOnCustomLayerAndStyleOnTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedDefaultLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();

      BasicDrawLinkedLengthData expectedBasicLinkedLengthData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedCustomData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedCustomData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedCustomData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedCustomData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedDefaultLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalSegmentsDrawThreeSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultLinkedLengthData.TotalCountDrawThreeSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedBasicLinkedLengthData.TotalLengthDrawThreeSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }

    [When(@"the estimator activates polar mode then draws a one segment linked length annotation on default layer with default style")]
    public void WhenTheEstimatorActivatesPolarModeThenDrawsAOneSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyle()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsPage.ClickPolarAngleRadioButtonByIndex(5);
      Thread.Sleep(5000);
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationPage.ClickAnnotationDrawTool("Polar");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator selects the annotation drawn with polar mode")]
    public void WhenTheEstimatorSelectsTheAnnotationDrawnWithPolarMode()
    {
      int[] xyCoords = { 245, 85 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
