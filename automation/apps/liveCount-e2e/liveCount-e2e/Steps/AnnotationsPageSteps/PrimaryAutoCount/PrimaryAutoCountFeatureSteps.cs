using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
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


    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;


    public PrimaryAutoCountFeatureSteps
      (

      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper

      )
    {

      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;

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

      string primarySearchName = "A1 90 Rotation 90%";

      _graphicalTakeoffAutoCountHelper.CreatePrimaryAutoCountSearchWithParameters ("AutoCount", "newPrimarySearch",
                                       xyCoords, primarySearchName, 293, RotationOption.OriginalRotation,
                                       0, 0, 0 );
    }

    [When(@"the estimator draws search result")]
    public void WhenTheEstimatorDrawsSearchResult()
    {
      ScenarioContext.Current.Pending();
    }

    [Then(@"the estimator validates the search name and count")]
    public void ThenTheEstimatorValidatesTheSearchNameAndCount()
    {
      ScenarioContext.Current.Pending();
    }

  }
}
