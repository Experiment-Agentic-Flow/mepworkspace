using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.PrimaryAutoCount.BasicDraw
{
  [Binding]
  public class PrimaryAutoCountFeatureSteps
  {
    #region TestData

    private static List<AutoCountProperties> autoCount = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<ToasterSnackBarMessaging> message = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"));
    private static List<ValuesSliderAutoCount> slider = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"));
    private AutoCountProperties autoCountCustomRotationPropertiesImperial = autoCount[4];
    private AutoCountProperties autoCountCustomRotationPropertiesMetric = autoCount[5];
    private AutoCountProperties autoCountNinetyRotationPropertiesImperial = autoCount[2];
    private AutoCountProperties autoCountNinetyRotationPropertiesMetric = autoCount[3];
    private AutoCountProperties autoCountOriginalRotationPropertiesImperial = autoCount[0];
    private AutoCountProperties autoCountOriginalRotationPropertiesMetric = autoCount[1];
    private AutoCountProperties DuplexGFCI = autoCount[11];
    private AutoCountProperties DuplexStandard = autoCount[12];
    private AutoCountProperties DuplexWeatherproofGFCI = autoCount[13];
    private ValuesSliderAutoCount endSliderHandle = slider[2];
    private AutoCountProperties QuadruplexStandard = autoCount[14];
    private AutoCountProperties SingleplexStandard = autoCount[15];
    private ValuesSliderAutoCount sliderConfidence = slider[0];
    private ValuesSliderAutoCount sliderInterval = slider[3];
    private ToasterSnackBarMessaging snackBarMessaging = message[0];
    private ValuesSliderAutoCount startSliderHandle = slider[1];
    private ToasterSnackBarMessaging toasterMessaging = message[1];
    private CanvasCoordinates xy462CanvasCoordinates = coordinates[20];
    private CanvasCoordinates xy513CanvasCoordinates = coordinates[19];
    private CanvasCoordinates xy543CanvasCoordinates = coordinates[22];
    private CanvasCoordinates xy555CanvasCoordinates = coordinates[21];

    #endregion TestData

    #region Constructor Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Constructor Variables

    #region Constructor

    public PrimaryAutoCountFeatureSteps
      (
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
      )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the green toaster for initiated Auto Count")]
    public void ThenTheEstimatorValidatesTheGreenToasterForInitiatedAutoCount()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(toasterMessaging.initiateNewAutoCountSearchToaster, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the returned automated takeoff search results")]
    public void ThenTheEstimatorValidatesTheReturnedAutomatedTakeoffSearchResults()
    {
      // Duplex - GFCI
      Assert.Equal(DuplexGFCI.automatedTakeoffSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
      Assert.Equal(DuplexGFCI.automatedTakeoffSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));

      //Duplex - Standard
      Assert.Equal(DuplexStandard.automatedTakeoffSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(1));
      Assert.Equal(DuplexStandard.automatedTakeoffSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(1));

      // Duplex - Weatherproof-GFCI
      Assert.Equal(DuplexWeatherproofGFCI.automatedTakeoffSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(2));
      Assert.Equal(DuplexWeatherproofGFCI.automatedTakeoffSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(2));

      // Quadruplex - Standard
      Assert.Equal(QuadruplexStandard.automatedTakeoffSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(3));
      Assert.Equal(QuadruplexStandard.automatedTakeoffSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(3));

      // Singleplex - Standard
      Assert.Equal(SingleplexStandard.automatedTakeoffSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(4));
      Assert.Equal(SingleplexStandard.automatedTakeoffSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(4));
    }

    [Then(@"the estimator validates the search name and count on AutoCount Properties Side Panel for custom rotation and (.*)")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCountOnAutoCountPropertiesSidePanelForCustomRotationAnd(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(autoCountCustomRotationPropertiesImperial.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountCustomRotationPropertiesImperial.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(autoCountCustomRotationPropertiesMetric.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountCustomRotationPropertiesMetric.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the search name and count on AutoCount Properties Side Panel for ninety degrees rotation and (.*)")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCountOnAutoCountPropertiesSidePanelForNinetyDegreesRotationAnd(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(autoCountNinetyRotationPropertiesImperial.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountNinetyRotationPropertiesImperial.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(autoCountNinetyRotationPropertiesMetric.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountNinetyRotationPropertiesMetric.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the search name and count on AutoCount Properties Side Panel for original rotation and (.*)")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCountOnAutoCountPropertiesSidePanelForOriginalRotationAnd(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(autoCountOriginalRotationPropertiesImperial.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountOriginalRotationPropertiesImperial.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(autoCountOriginalRotationPropertiesMetric.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountOriginalRotationPropertiesMetric.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(0));
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [Then(@"the estimator validates the snackbar graphical area")]
    public void ThenTheEstimatorValidatesTheSnackbarGraphicalArea()
    {
      Assert.Equal(snackBarMessaging.newPrimaryAutoCountSnackbar, _canvasSnackbarPage.ReturnTextSnackBarTextContent());
    }

    [When(@"the estimator clicks new search button")]
    public void WhenTheEstimatorClicksNewSearchButton()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
    }

    [When(@"the estimator creates a new Primary AutoCount search with custom layer, style and using custom rotation with eighty percent confidence, start slider ninety, end slider one hundred twenty and slider interval thirty one degrees")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithCustomLayerStyleAndUsingCustomRotationWithEightyPercentConfidenceStartSliderNinetyEndSliderOneHundredTwentyAndSliderIntervalThirtyOneDegrees()
    {
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      CreatePrimaryAutoCountSearchCustomRotation80PercentConfidence();
    }

    [When(@"the estimator creates a new Primary AutoCount search with custom layer, style and using nine degrees rotation with seventy percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithCustomLayerStyleAndUsingNineDegreesRotationWithSeventyPercentConfidence()
    {
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      CreatePrimaryAutoCountSearch90Rotation70PercentConfidence();
    }

    [When(@"the estimator creates a new Primary AutoCount search with custom layer, style and using original rotation with fifty percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithCustomLayerStyleAndUsingOriginalRotationWithFiftyPercentConfidence()
    {
      _canvasSetupHelper.CreateCustomLayerWithStyleSetActiveOnCanvas();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      CreatePrimaryAutoCountSearchOriginalRotation50PercentConfidence();
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer and style")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };

      _canvasSetupHelper.LaunchCanvasSetActualSize();
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
      (
      xyCoords,
      "A1 Original 50%",
      "Original Rotation",
      sliderConfidence.fiftyPercent
      );
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using custom rotation with eighty percent confidence, start slider ninety, end slider one hundred twenty and slider interval thirty one degrees")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingCustomRotationWithEightyPercentConfidenceStartSliderNinetyEndSliderOneHundredTwentyAndSliderIntervalThirtyOneDegrees()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      CreatePrimaryAutoCountSearchCustomRotation80PercentConfidence();
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using nine degrees rotation with seventy percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingNineDegreesRotationWithSeventyPercentConfidence()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      CreatePrimaryAutoCountSearch90Rotation70PercentConfidence();
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using original rotation with fifty percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingOriginalRotationWithFiftyPercentConfidence()
    {
      _canvasSetupHelper.LaunchCanvasSetActualSize();
      CreatePrimaryAutoCountSearchOriginalRotation50PercentConfidence();
    }

    [When(@"the estimator views auto count side panel")]
    public void WhenTheEstimatorViewsAutoCountSidePanel()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("AutomatedTakeoff");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      // a sleep of this size is necessary to allow the automated takeoff process to scan drawing and return results - this will be refactored when progress indicator is implemented
      Thread.Sleep(150000);
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _canvasSnackbarPage.IsReviewSnackbarButtonVisible();
      _canvasSnackbarPage.ClickReviewSnackbarButton();
      _waitHelper.PowerNap("large");
    }

    private void CreatePrimaryAutoCountSearch90Rotation70PercentConfidence()
    {
      int[] xyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
        (
        xyCoords,
        "A1 90° Rotation 70%",
        "90° Rotations",
        sliderConfidence.seventyPercent
        );
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }

    private void CreatePrimaryAutoCountSearchCustomRotation80PercentConfidence()
    {
      int[] xyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
     (
     xyCoords,
     "A1 Custom Rotation 80%",
     "Custom Rotations",
     sliderConfidence.eightyPercent,
     endSliderHandle.oneHundredTwentyDegrees,
     startSliderHandle.ninetyDegrees,
     sliderInterval.thirtyDegrees
     );
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }

    private void CreatePrimaryAutoCountSearchOriginalRotation50PercentConfidence()
    {
      int[] xyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
        (
        xyCoords,
        "A1 Original 50%",
        "Original Rotation",
        sliderConfidence.fiftyPercent
        );
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
    }
  }
}
