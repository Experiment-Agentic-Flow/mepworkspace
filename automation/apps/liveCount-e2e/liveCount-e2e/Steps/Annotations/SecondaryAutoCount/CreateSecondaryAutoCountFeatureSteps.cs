using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using OpenQA.Selenium;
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

    private AutoCountProperties autoCountCustomRotationPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"))[4];
    private AutoCountProperties autoCountCustomRotationPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"))[5];
    private AutoCountProperties autoCountNinetyRotationPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"))[2];
    private AutoCountProperties autoCountNinetyRotationPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"))[3];
    private AutoCountProperties autoCountOriginalRotationPropertiesImperial = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"))[0];
    private AutoCountProperties autoCountOriginalRotationPropertiesMetric = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"))[1];
    private ValuesSliderAutoCount endSliderHandle = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[2];
    private ValuesSliderAutoCount sliderConfidence = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[0];
    private ValuesSliderAutoCount sliderInterval = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[3];
    private ToasterSnackBarMessaging snackBarMessaging = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"))[0];
    private ValuesSliderAutoCount startSliderHandle = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[1];
    private ToasterSnackBarMessaging toasterMessaging = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"))[1];
    private CanvasCoordinates xy462CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[20];
    private CanvasCoordinates xy513CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[19];
    private CanvasCoordinates xy543CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[22];
    private CanvasCoordinates xy555CanvasCoordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"))[21];

    #endregion TestData

    #region Constructor Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private WaitHelper _waitHelper;

    #endregion Constructor Variables

    #region Constructor

    public CreateSecondaryAutoCountFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasSetupHelper canvasSetupHelper,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the returned secondary search result")]
    public void ThenTheEstimatorValidatesTheReturnedSecondarySearchResult()
    {
      Assert.Equal("Secondary Search", _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchName(1));
      Assert.Equal("104/104", _graphicalTakeoffAutoCountPage.ReturnTextAutoCountSearchCount(1));
    }

    [When(@"the estimator creates a secondary Auto Count with original rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithOriginalRotation()
    {
      CreateSecondaryAutoCount("Original Rotation");
    }

    private void CreateSecondaryAutoCount(string rotationOption)
    {
      int[] primarySearchxyCoords = {
        xy513CanvasCoordinates.xCoord, xy462CanvasCoordinates.yCoord,
        xy555CanvasCoordinates.xCoord, xy543CanvasCoordinates.yCoord,
      };

      int[] secondarySearchxyCoords = {
        763,234,814,308
      };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters
        (
        primarySearchxyCoords,
      "PrimarySearch",
        "90° Rotations",
        sliderConfidence.seventyPercent
        );

      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
      _graphicalTakeoffAutoCountPage.ClickOnReturnedPrimarySearchResult(0);
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickSecondarySearchIcon();
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(secondarySearchxyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount("Secondary Search");
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickRotationOption(rotationOption);
      _graphicalTakeoffAutoCountPage.ClickCreateSearchButtonModalAutoCount();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();

      //_waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountResultsDialogButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
    }
  }
}
