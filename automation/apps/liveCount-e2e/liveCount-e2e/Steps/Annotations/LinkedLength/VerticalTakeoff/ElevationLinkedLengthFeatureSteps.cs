using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using liveCount_e2e.TestData.LinkedLength.VerticalTakeoff.Elevation;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.IO;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.VerticalTakeoff
{
  [Binding]
  class ElevationLinkedLengthFeatureSteps
  {
    //Coordinate Data
    CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];
    CanvasCoordinates xy100CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[1];
    CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    CanvasCoordinates xy250CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[3];
    CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Annotation Properties Data - Imperial
    Imperial imperialCommonTestValues = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[0];
    Imperial imperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[1];
    ElevationImperial imperial3SegmentElevation = JsonConvert.DeserializeObject<List<ElevationImperial>>(File.ReadAllText(@"TestData/LinkedLength/VerticalTakeoff/Elevation/Imperial.json"))[0];
    ElevationImperial imperialUpdatedElevation = JsonConvert.DeserializeObject<List<ElevationImperial>>(File.ReadAllText(@"TestData/LinkedLength/VerticalTakeoff/Elevation/Imperial.json"))[1];

    //Annotation Properties Data - Metric
    Metric metricCommonTestValues = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[0];
    Metric metricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[1];
    ElevationMetric metric3SegmentElevation = JsonConvert.DeserializeObject<List<ElevationMetric>>(File.ReadAllText(@"TestData/LinkedLength/VerticalTakeoff/Elevation/Metric.json"))[0];
    ElevationMetric metricUpdatedElevation = JsonConvert.DeserializeObject<List<ElevationMetric>>(File.ReadAllText(@"TestData/LinkedLength/VerticalTakeoff/Elevation/Metric.json"))[1];

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;

    public ElevationLinkedLengthFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
    DebugToolsSidePanelHelper debugToolsSidePanelHelper,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    HeaderPage headerpage,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    SettingsStyleHelper settingsStyleHelper,
    UserSettingsHelper userSettingsHelper,
    WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStyleHelper = settingsStyleHelper;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style with (.*) by the context menu")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheContextMenu(string elevationValue)
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      int[] xyCoords1 = {
        //interior point 2 xy with Adder
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy with Adder
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawLinked3SegmentLengthWithVerticalContextMenu("elevation", elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style with (.*) by the shortcut key")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheShortcutKey(string elevationValue)
    {
      int[] xyCoords = {
        //start xy
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //interior point 1 xy
        xy150CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      int[] xyCoords1 = {
        //interior point 2 xy
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
        //end xy
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };

      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings", Times.MINUTE);
      _userSettingsHelper.UserSettingsSelectVerticalLength("elevation");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _debugToolsSidePanelHelper.DrawLinked3SegmentLengthWithVerticalShortCutKey(elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [Then(@"the estimator validates the linked length with elevation via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithElevationViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialCommonTestValues.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(imperialCommonTestValues.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperial3SegmentElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperial3SegmentElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperial3SegmentElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());;
          Assert.Equal(imperial3SegmentElevation.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricCommonTestValues.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(metricCommonTestValues.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(metricCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metric3SegmentElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metric3SegmentElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metric3SegmentElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments()); ;
          Assert.Equal(metric3SegmentElevation.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the linked length with updated elevation via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithUpdatedElevationViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialUpdatedElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperial3SegmentElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperial3SegmentElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments()); ;
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricUpdatedElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metric3SegmentElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metric3SegmentElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments()); ;
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }


  }
}
