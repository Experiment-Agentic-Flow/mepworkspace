using liveCount_e2e.Pages.Header;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using liveCount_e2e.TestData.AutoCount;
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

namespace liveCount_e2e.Steps.AnnotationsPageSteps.PrimaryAutoCount
{
  [Binding]
  public class PrimaryAutoCountFeatureSteps
  {
    //Data
    CanvasCoordinates xy325CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[7];
    CanvasCoordinates xy290CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[6];
    CanvasCoordinates xy360CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[9];
    CanvasCoordinates xy350CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[8];
    AutoCountProperties autoCountOriginalRotationPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[0];
    AutoCountProperties autoCountOriginalRotationPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[1];
    AutoCountProperties autoCountNinetyRotationPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[2];
    AutoCountProperties autoCountNinetyRotationPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[3];
    AutoCountProperties autoCountCustomRotationPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[4];
    AutoCountProperties autoCountCustomRotationPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[5];
    ValuesSliderAutoCount sliderConfidence = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/ValuesSliderAutoCount.json"))[0];
    ValuesSliderAutoCount startSliderHandle = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/ValuesSliderAutoCount.json"))[1];
    ValuesSliderAutoCount endSliderHandle = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/ValuesSliderAutoCount.json"))[2];
    ValuesSliderAutoCount sliderInterval = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/ValuesSliderAutoCount.json"))[3];
    ToasterSnackBarMessaging snackBarMessaging = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"))[0];
    ToasterSnackBarMessaging toasterMessaging = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"))[1];

    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private CanvasToasterPage _canvasToasterPage;
    private HeaderPage _headerPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;
    private SettingsStyleHelper _settingsStyleHelper;
    

    public PrimaryAutoCountFeatureSteps
      (
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSnackbarPage canvasSnackbarPage,
      CanvasToasterPage canvasToasterPage,
      HeaderPage headerPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper,
      SettingsStyleHelper settingsStyleHelper
      )
    {
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSnackbarPage = canvasSnackbarPage;
      _canvasToasterPage = canvasToasterPage;
      _headerPage = headerPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _waitHelper = waitHelper;
      _settingsStyleHelper = settingsStyleHelper;
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using original rotation with fifty percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingOriginalRotationWithFiftyPercentConfidence()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
      };
      
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters ("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 Original 50%", sliderConfidence.fiftyPercent, RotationOption.OriginalRotation,
                                       0, 0, 0 );

      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
    }

    [Then(@"the estimator validates the search name and count on AutoCount Properties Side Panel for original rotation and (.*)")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCountOnAutoCountPropertiesSidePanelForOriginalRotationAnd(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(autoCountOriginalRotationPropertiesImperial.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountOriginalRotationPropertiesImperial.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0));
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(autoCountOriginalRotationPropertiesMetric.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountOriginalRotationPropertiesMetric.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0));
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using nine degrees rotation with seventy percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingNineDegreesRotationWithSeventyPercentConfidence()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 90° Rotation 70%", sliderConfidence.seventyPercent, RotationOption.NinetyDegrees,
                                       0, 0, 0);

      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
    }

    [Then(@"the estimator validates the search name and count on AutoCount Properties Side Panel for ninety degrees rotation and (.*)")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCountOnAutoCountPropertiesSidePanelForNinetyDegreesRotationAnd(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(autoCountNinetyRotationPropertiesImperial.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountNinetyRotationPropertiesImperial.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0));
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(autoCountNinetyRotationPropertiesMetric.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountNinetyRotationPropertiesMetric.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0));
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using custom rotation with eighty percent confidence, start slider ninety, end slider one hundred twenty and slider interval thirty one degrees")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingCustomRotationWithEightyPercentConfidenceStartSliderNinetyEndSliderOneHundredTwentyAndSliderIntervalThirtyOneDegrees()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 Custom Rotation 80%", sliderConfidence.eightyPercent, RotationOption.CustomRotations,
                                       endSliderHandle.oneHundredTwentyDegrees, startSliderHandle.ninetyDegrees, sliderInterval.thirtyOneDegrees);

      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
    }

    [Then(@"the estimator validates the search name and count on AutoCount Properties Side Panel for custom rotation and (.*)")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCountOnAutoCountPropertiesSidePanelForCustomRotationAnd(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(autoCountCustomRotationPropertiesImperial.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountCustomRotationPropertiesImperial.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0));
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(autoCountCustomRotationPropertiesMetric.primaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0));
          Assert.Equal(autoCountCustomRotationPropertiesMetric.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0));
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }

    [When(@"the estimator creates a new Primary AutoCount search with custom layer, style and using original rotation with fifty percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithCustomLayerStyleAndUsingOriginalRotationWithFiftyPercentConfidence()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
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
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 Original 50%", sliderConfidence.fiftyPercent, RotationOption.OriginalRotation,
                                       0, 0, 0);

      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
    }

    [When(@"the estimator creates a new Primary AutoCount search with custom layer, style and using nine degrees rotation with seventy percent confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithCustomLayerStyleAndUsingNineDegreesRotationWithSeventyPercentConfidence()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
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
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 90° Rotation 70%", sliderConfidence.seventyPercent, RotationOption.NinetyDegrees,
                                       0, 0, 0);

      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
    }

    [When(@"the estimator creates a new Primary AutoCount search with custom layer, style and using custom rotation with eighty percent confidence, start slider ninety, end slider one hundred twenty and slider interval thirty one degrees")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithCustomLayerStyleAndUsingCustomRotationWithEightyPercentConfidenceStartSliderNinetyEndSliderOneHundredTwentyAndSliderIntervalThirtyOneDegrees()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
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
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 Custom Rotation 80%", sliderConfidence.eightyPercent, RotationOption.CustomRotations,
                                       endSliderHandle.oneHundredTwentyDegrees, startSliderHandle.ninetyDegrees, sliderInterval.thirtyOneDegrees);

      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
    }

    [When(@"the estimator clicks new search button")]
    public void WhenTheEstimatorClicksNewSearchButton()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickNewSearchAutoCountButton();
    }

    [Then(@"the estimator validates the snackbar graphical area")]
    public void ThenTheEstimatorValidatesTheSnackbarGraphicalArea()
    {
      Assert.Equal(snackBarMessaging.newPrimaryAutoCountSnackbar, _canvasSnackbarPage.ReturnTextSnackBarTextContent());
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer and style")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerAndStyle()
    {
      int[] xyCoords = {
        //start xy
        xy325CanvasCoordinates.xCoord,
        xy290CanvasCoordinates.yCoord,
        //end xy
        xy360CanvasCoordinates.xCoord,
        xy350CanvasCoordinates.yCoord
      };

      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 Original 50%", sliderConfidence.fiftyPercent, RotationOption.OriginalRotation,
                                       0, 0, 0);
    }

    [Then(@"the estimator validates the green toaster for initiated Auto Count")]
    public void ThenTheEstimatorValidatesTheGreenToasterForInitiatedAutoCount()
    {
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(toasterMessaging.initiateNewAutoCountSearchToaster, _canvasToasterPage.ReturnTextToasterMessageBox());
    }


  }
}












