using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.Pages.Header;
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
using liveCount_e2e.Helper;

namespace liveCount_e2e.Steps.Annotations.UnlinkedLength.VerticalTakeoff
{
  [Binding]
  internal class AddersUnlinkedLengthAnnotationFeatureSteps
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
    private AnnotationProperties annotationPropertiesImperialCancelUnlinkedAdders = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Adders/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    private AnnotationProperties annotationPropertiesMetricCancelUnlinkedAdders = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Adders/Metric.json"))[0];

    private AnnotationProperties updatedUnlinkedAdderValueImperial = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Adders/Imperial.json"))[1];

    private AnnotationProperties updatedUnlinkedAdderValueMetric = JsonConvert.DeserializeObject<List<AnnotationProperties>>(File.ReadAllText(@"TestData/UnlinkedLength/VerticalTakeoff/Adders/Metric.json"))[1];

    private CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];

    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];

    private CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public AddersUnlinkedLengthAnnotationFeatureSteps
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

    [Then(@"the estimator validates the unlinked length with adders via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithAddersViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }

      int[] xyCoords1 = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }

      int[] xyCoords2 = {
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length with updated adder via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheUnlinkedLengthWithUpdatedAdderViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(updatedUnlinkedAdderValueImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesImperialCancelUnlinkedAdders.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          Assert.Equal(updatedUnlinkedAdderValueMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(annotationPropertiesMetricCancelUnlinkedAdders.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by context menu")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByContextMenu(string adderValue)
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
      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithAddersContextMenu(adderValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment unlinked length annotation on default layer with default style with (.*) by shortcut key")]
    public void WhenTheEstimatorDrawsThreeSegmentUnlinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByShortcutKey(string adderValue)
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
      _userSettingsHelper.UserSettingsSelectVerticalLength("adders");
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationDrawHelper.DrawUnlinked3SegmentLengthWithVerticalShortCutKey(adderValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
