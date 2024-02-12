using liveCount_e2e.Helper;
using liveCount_e2e.TestData.WorkspaceData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.RectangularWorkspace.CustomScaledWorkspaceWithAnnotations
{
  [Binding]
  internal class CustomScaledPolygonRectangularWorkspaceWithAnnotationsFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Test Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<WorkspaceData> workspace = JsonConvert.DeserializeObject<List<WorkspaceData>>(File.ReadAllText(@"TestData/WorkspaceData/WorkspaceData.json"));
    private WorkspaceData dimensionCalibratedScaleImperial = workspace[6];
    private WorkspaceData dimensionCalibratedScaleMetric = workspace[9];
    private WorkspaceData dimensionCustomScaleImperial = workspace[5];
    private WorkspaceData dimensionCustomScaleMetric = workspace[8];
    private WorkspaceData dimensionLengthCustomScaleImperial = workspace[7];
    private WorkspaceData dimensionLengthCustomScaleMetric = workspace[10];
    private CanvasCoordinates xy100CanvasCoordinates = coordinates[1];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy250CanvasCoordinates = coordinates[3];
    private CanvasCoordinates xy450CanvasCoordinates = coordinates[15];
    private CanvasCoordinates xy700CanvasCoordinates = coordinates[16];
    private CanvasCoordinates xy900CanvasCoordinates = coordinates[17];

    #endregion Test Data

    #region Constructor

    public CustomScaledPolygonRectangularWorkspaceWithAnnotationsFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      WaitHelper waitHelper,
      GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _waitHelper = waitHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
    }

    #endregion Constructor

    [Then(@"the estimator selects and validates the existing dimension annotation properties after custom ""([^""]*)"" scale applied")]
    public void ThenTheEstimatorSelectsAndValidatesTheExistingDimensionAnnotationPropertiesAfterCustomScaleApplied(string unitOfMeasure)
    {
      int[] xyCoordsClickOutsideAnnotation = { xy450CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      int[] xyCoordsSelectAnnotation = { xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsClickOutsideAnnotation);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(dimensionLengthCustomScaleImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(dimensionLengthCustomScaleMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      };
    }

    [Then(@"the estimator selects and validates the existing unlinked length annotation properties after custom (.*) scale applied")]
    [Then(@"the estimator selects and validates the existing linked length annotation properties after custom (.*) scale applied")]
    public void ThenTheEstimatorSelectsAndValidatesTheExistingLengthAnnotationPropertiesAfterCustomScaleApplied(string unitOfMeasure)
    {
      int[] xyCoordsClickOutsideAnnotation = { xy450CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      int[] xyCoordsSelectAnnotation = { xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsClickOutsideAnnotation);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoordsSelectAnnotation);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(dimensionLengthCustomScaleImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(dimensionLengthCustomScaleMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the dimension annotation contained within the calibrated rectangular workspace via the Annotation Properties Side Panel for ""([^""]*)""")]
    [Then(@"the estimator validates the dimension annotation contained within the calibrated polygon workspace via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationContainedWithinTheCalibratedRectangularWorkspaceViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(dimensionCalibratedScaleImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(dimensionCalibratedScaleMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the dimension annotation contained within the custom scaled rectangular workspace via the Annotation Properties Side Panel for ""([^""]*)""")]
    [Then(@"the estimator validates the dimension annotation contained within the custom scaled polygon workspace via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheDimensionAnnotationContainedWithinTheCustomScaledRectangularWorkspaceViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(dimensionCustomScaleImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(dimensionCustomScaleMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalDimensionLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length annotation contained within the calibrated rectangular workspace via the Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the linked length annotation contained within the calibrated rectangular workspace via the Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the unlinked length annotation contained within the calibrated polygon workspace via the Annotation Properties Side Panel for '([^']*)'")]
    [Then(@"the estimator validates the linked length annotation contained within the calibrated polygon workspace via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheLengthAnnotationContainedWithinTheCalibratedRectangularWorkspaceViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(dimensionCalibratedScaleImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(dimensionCalibratedScaleMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the unlinked length annotation contained within the custom scaled rectangular workspace via the Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the linked length annotation contained within the custom scaled rectangular workspace via the Annotation Properties Side Panel for (.*)")]
    [Then(@"the estimator validates the unlinked length annotation contained within the custom scaled polygon workspace via the Annotation Properties Side Panel for '([^']*)'")]
    [Then(@"the estimator validates the linked length annotation contained within the custom scaled polygon workspace via the Annotation Properties Side Panel for '([^']*)'")]
    public void ThenTheEstimatorValidatesTheLengthAnnotationContainedWithinTheCustomScaledRectangularWorkspaceViaTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);

      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":

          Assert.Equal(dimensionCustomScaleImperial.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(dimensionCustomScaleMetric.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the draws a dimension annotation in the calibrated rectangular workspace")]
    [When(@"the estimator draws a dimension annotation in the calibrated polygon workspace")]
    public void WhenTheDrawsADimensionAnnotationInTheCalibratedRectangularWorkspace()
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
    }

    [When(@"the estimator draws a dimension annotation in the custom scaled polygon workspace")]
    [When(@"the draws a dimension annotation in the custom scaled rectangular workspace")]
    public void WhenTheDrawsADimensionAnnotationInTheCustomScaledRectangularWorkspace()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
    }

    [When(@"the draws a linked length annotation in the calibrated rectangular workspace")]
    [When(@"the draws a linked length annotation in the calibrated polygon workspace")]
    public void WhenTheDrawsALinkedLengthAnnotationInTheCalibratedRectangularWorkspace()
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the draws a linked length annotation in the custom scaled rectangular workspace")]
    [When(@"the draws a linked length annotation in the custom scaled polygon workspace")]
    public void WhenTheDrawsALinkedLengthAnnotationInTheCustomScaledRectangularWorkspace()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the draws an unlinked length annotation in the calibrated rectangular workspace")]
    [When(@"the draws an unlinked length annotation in the calibrated polygon workspace")]
    public void WhenTheDrawsAnUnlinkedLengthAnnotationInTheCalibratedRectangularWorkspace()
    {
      int[] xyCoords = { xy700CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord, xy900CanvasCoordinates.xCoord, xy450CanvasCoordinates.yCoord };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the draws an unlinked length annotation in the custom scaled rectangular workspace")]
    [When(@"the draws an unlinked length annotation in the custom scaled polygon workspace")]
    public void WhenTheDrawsAnUnlinkedLengthAnnotationInTheCustomScaledRectangularWorkspace()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws a dimension annotation within the placed polygon workspace")]
    [When(@"the estimator draws a dimension annotation within the placed rectangular workspace")]
    public void WhenTheEstimatorDrawsADimensionAnnotationWithinThePlacedPolygonWorkspace()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("Dimension", "Click", xyCoords);
    }

    [When(@"the estimator draws a linked length annotation within the placed polygon workspace")]
    [When(@"the estimator draws a linked length annotation within the placed rectangular workspace")]
    public void WhenTheEstimatorDrawsALinkedLengthAnnotationWithinThePlacedPolygonWorkspace()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator draws an unlinked length annotation within the placed polygon workspace")]
    [When(@"the estimator draws an unlinked length annotation within the placed rectangular workspace")]
    public void WhenTheEstimatorDrawsAnUnlinkedLengthAnnotationWithinThePlacedPolygonWorkspace()
    {
      int[] xyCoords = { xy100CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord, xy250CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
    }

    [When(@"the estimator selects the existing polygon workspace and applies a custom (.*) scale")]
    [When(@"the estimator selects the existing rectangular workspace and applies a custom (.*) scale")]
    public void WhenTheEstimatorSelectsTheExistingPolygonWorkspaceAndAppliesACustomScale(string unitOfMeasure)
    {
      int[] xyCoords = { xy250CanvasCoordinates.xCoord, xy250CanvasCoordinates.yCoord };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateWorkspaceScaleAnnotationSidePanel(unitOfMeasure);
    }
  }
}
