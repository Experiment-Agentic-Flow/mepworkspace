using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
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
using liveCount_e2e.TestData.GeneralDrawData;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.VerticalTakeoff
{
  [Binding]
  internal class ElevationLinkedLengthFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private UserSettingsHelper _userSettingsHelper;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy350CanvasCoordinates = coordinates[8];

    #endregion Data

    #region Constructor

    public ElevationLinkedLengthFeatureSteps
    (
    CanvasAnnotationHelper canvasAnnotationHelper,
    CanvasSetupHelper canvasSetupHelper,
    DebugToolsSidePanelHelper debugToolsSidePanelHelper,
    GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
    GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
    GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper,
    HeaderPage headerpage,
    LeftHandNavigationPanelPage leftHandNavigationPanelPage,
    UserSettingsHelper userSettingsHelper,
    WaitHelper waitHelper
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _headerPage = headerpage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _userSettingsHelper = userSettingsHelper;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the linked length with elevation via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithElevationViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoordsOutsideAnnotation = { xy350CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };
      int[] xyCoordsSelectAnnotation = { xy200CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsOutsideAnnotation);
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultElevationData = ElevationLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      ElevationLinkedLengthData expectedElevationData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedElevationData = ElevationLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedElevationData = ElevationLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(expectedDefaultElevationData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultElevationData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedElevationData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      Assert.Equal(expectedElevationData.Elevation, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
    }

    [Then(@"the estimator validates the linked length with updated elevation via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithUpdatedElevationViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultElevationData = ElevationLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      ElevationLinkedLengthData expectedElevationData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedElevationData = ElevationLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedElevationData = ElevationLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedBasicLinkedLengthData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedBasicLinkedLengthData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(expectedDefaultElevationData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultElevationData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedElevationData.TotalLengthUpdated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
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
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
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
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawLinked3SegmentLengthWithVerticalShortCutKey(elevationValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
