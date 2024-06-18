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
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.TestData.GeneralDrawData;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.VerticalTakeoff
{
  [Binding]
  internal class AddersLinkedLengthFeatureSteps
  {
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
    private CanvasCoordinates xy150CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[5];
    private CanvasCoordinates xy200CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[2];
    private CanvasCoordinates xy300CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[4];

    //Coordinate Data
    private CanvasCoordinates xy85CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[0];

    public AddersLinkedLengthFeatureSteps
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

    [Then(@"the estimator applies a new vertical adder value in the Annotation Properties Side Panel")]
    [Then(@"the estimator applies a new vertical adder elevation value in the Annotation Properties Side Panel")]
    public void ThenTheEstimatorAppliesANewVerticalAdderValueInTheAnnotationPropertiesSidePanel()
    {
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysVerticalTakeoffValueField("100");
      Thread.Sleep(3000);
    }

    [Then(@"the estimator validates the linked length with adders via Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithAddersViaAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultAddersData = AddersLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      AddersLinkedLengthData expectedAddersData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationMetriclLinkedLength();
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
      Assert.Equal(expectedDefaultAddersData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultAddersData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedAddersData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

      int[] xyCoords1 = {
        xy200CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedAddersData.Adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());

      int[] xyCoords2 = {
        xy300CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedAddersData.Adders, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAdderValueField());
    }

    [Then(@"the estimator validates the linked length with updated adder via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithUpdatedAdderViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      var expectedBasicLinkedLengthData = BasicDrawLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultAddersData = AddersLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      AddersLinkedLengthData expectedAddersData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
          expectedAddersData = AddersLinkedLengthData.GetAnnotationMetriclLinkedLength();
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
      Assert.Equal(expectedDefaultAddersData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultAddersData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedAddersData.TotalLengthUpdated, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style with (.*) by context menu")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByContextMenu(string adderValue)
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
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawLinked3SegmentLengthWithVerticalContextMenu("adders", adderValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws three segment linked length annotation on default layer with default style with (.*) by shortcut key")]
    public void WhenTheEstimatorDrawsThreeSegmentLinkedLengthAnnotationOnDefaultLayerWithDefaultStyleWithByShortcutKey(string adderValue)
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
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _debugToolsSidePanelHelper.DrawLinked3SegmentLengthWithVerticalShortCutKey(adderValue, xyCoords, xyCoords1);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }
  }
}
