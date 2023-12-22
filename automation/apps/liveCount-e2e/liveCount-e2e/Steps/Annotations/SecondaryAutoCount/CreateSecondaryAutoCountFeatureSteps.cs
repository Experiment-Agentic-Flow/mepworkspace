using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.SecondaryAutoCount
{
  [Binding]
  internal class CreateSecondaryAutoCountFeatureSteps
  {
    #region TestData

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private static List<AutoCountProperties> secondarySearchProperties = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private AutoCountProperties primarySearchName = secondarySearchProperties[3];
    private AutoCountProperties rotation = secondarySearchProperties[9];
    private AutoCountProperties secondaryResultCount = secondarySearchProperties[10];
    private AutoCountProperties secondarySearchName = secondarySearchProperties[8];
    private ValuesSliderAutoCount sliderConfidence = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[0];
    private CanvasCoordinates xy462CanvasCoordinates = coordinates[20];
    private CanvasCoordinates xy513CanvasCoordinates = coordinates[19];
    private CanvasCoordinates xy543CanvasCoordinates = coordinates[22];
    private CanvasCoordinates xy555CanvasCoordinates = coordinates[21];

    #endregion TestData

    #region Constructor Variables

    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;

    #endregion Constructor Variables

    #region Constructor

    public CreateSecondaryAutoCountFeatureSteps
      (
      CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage
      )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the returned secondary search result for custom rotation")]
    public void ThenTheEstimatorValidatesTheReturnedSecondarySearchResultForCustomRotation()
    {
      Assert.Equal(secondarySearchName.secondaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(1));
      Assert.Equal(secondaryResultCount.customRotation, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(1));
    }

    [Then(@"the estimator validates the returned secondary search result for ninety degree rotation")]
    public void ThenTheEstimatorValidatesTheReturnedSecondarySearchResultForNinetyDegreeRotation()
    {
      Assert.Equal(secondarySearchName.secondaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(1));
      Assert.Equal(secondaryResultCount.ninetyDegreeRotation, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(1));
    }

    [Then(@"the estimator validates the returned secondary search result for original rotation")]
    public void ThenTheEstimatorValidatesTheReturnedSecondarySearchResultForOriginalRotation()
    {
      Assert.Equal(secondarySearchName.secondaryAutoCountSearchName, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(1));
      Assert.Equal(secondaryResultCount.originalRotation, _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(1));
    }

    [When(@"the estimator creates a secondary Auto Count with custom rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithCustomRotation()
    {
      CreateSecondaryAutoCount(rotation.customRotation);
    }

    [When(@"the estimator creates a secondary Auto Count with ninety degree rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithNinetyDegreeRotation()
    {
      CreateSecondaryAutoCount(rotation.ninetyDegreeRotation);
    }

    [When(@"the estimator creates a secondary Auto Count with original rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithOriginalRotation()
    {
      CreateSecondaryAutoCount(rotation.originalRotation);
    }

    private void CreateSecondaryAutoCount(string rotationOption)
    {
      //createPrimaryAutoCount
      int[] primarySearchxyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };
      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(primarySearchxyCoords, primarySearchName.primaryAutoCountSearchName, rotation.originalRotation, sliderConfidence.seventyPercent);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();

      //createSecondaryAutoCount
      int[] secondarySearchxyCoords = {
        763,234,814,308
      };
      _graphicalTakeoffAutoCountHelper.CreateNewSecondaryAutoCountSearchAreaWithParameters(secondarySearchxyCoords, secondarySearchName.secondaryAutoCountSearchName, rotationOption);
    }
  }
}
