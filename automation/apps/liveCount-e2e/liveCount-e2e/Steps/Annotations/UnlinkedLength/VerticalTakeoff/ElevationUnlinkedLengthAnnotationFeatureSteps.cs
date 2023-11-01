using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.VerticalTakeoff
{
  [Binding]
  internal class ElevationUnlinkedLengthAnnotationFeatureSteps
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    private CanvasSetupHelper _canvasSetupHelper;

    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    private HeaderPage _headerPage;

    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;

    private UserSettingsHelper _userSettingsHelper;

    private WaitHelper _waitHelper;

    //Annotation Properties Data - Imperial
    private AnnotationProperties annotationPropertiesImperialCancelUnlinkedElevation = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Elevation/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    private AnnotationProperties annotationPropertiesMetricCancelUnlinkedElevation = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Elevation/Metric.json"))[0];

    private AnnotationProperties updatedElevationImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Elevation/Imperial.json"))[1];

    private AnnotationProperties updatedElevationMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Elevation/Metric.json"))[1];

    private CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];

    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public ElevationUnlinkedLengthAnnotationFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      HeaderPage headerpage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      UserSettingsHelper userSettingsHelper,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator validates the unlinked length with elevation via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithElevationViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length with updated elevation via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUpdatedElevationViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(updatedElevationImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(updatedElevationMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedElevation.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by the context menu")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheContextMenu(string elevationValue)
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
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithElevationContextMenu(elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by the shortcut key")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByTheShortcutKey(string elevationValue)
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
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithVerticalShortCutKey(elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
