using liveCount_e2e.Pages.LeftHandNavigationPanel;
using liveCount_e2e.TestData;
using MEP.automation.core.Helper;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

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
    AutoCountProperties autoCountPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[0];
    AutoCountProperties autoCountPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCountProperties.json"))[1];

    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WaitHelper _waitHelper;

    public PrimaryAutoCountFeatureSteps
      (
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      WaitHelper waitHelper
      )
    {
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _waitHelper = waitHelper;
    }

    [When(@"the estimator creates a new Primary AutoCount search with default layer, style and using original rotation with fifty degrees confidence")]
    public void WhenTheEstimatorCreatesANewPrimaryAutoCountSearchWithDefaultLayerStyleAndUsingOriginalRotationWithFiftyDegreesConfidence()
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
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters ("AutoCount", "newPrimarySearch",
                                       xyCoords, "A1 Original 50%", 160, RotationOption.OriginalRotation,
                                       0, 0, 0 );
      _graphicalTakeoffAutoCountPage.WaitForReturnedAutoCountSearchResult(0);
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
    }

    [Then(@"the estimator validates the search name and count")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCount(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0).ShouldBe(autoCountPropertiesImperial.primaryAutoCountSearchName);
          _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0).ShouldBe(autoCountPropertiesImperial.primaryAutoCountSearchCount);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(0).ShouldBe(autoCountPropertiesMetric.primaryAutoCountSearchName);
          _graphicalTakeoffAutoCountPage.ReturTextAutoCountSearchCount(0).ShouldBe(autoCountPropertiesMetric.primaryAutoCountSearchCount);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}


