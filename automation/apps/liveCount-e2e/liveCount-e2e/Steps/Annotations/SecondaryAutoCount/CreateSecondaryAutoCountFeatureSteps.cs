using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AutoCount;
using MEP.automation.core.Helpers;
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
    #region Canvas Coordinates Data

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy462CanvasCoordinates = coordinates[20];
    private CanvasCoordinates xy513CanvasCoordinates = coordinates[19];
    private CanvasCoordinates xy543CanvasCoordinates = coordinates[22];
    private CanvasCoordinates xy555CanvasCoordinates = coordinates[21];

    #endregion Canvas Coordinates Data

    #region Secondary Auto Count Data

    private static AutoCountProperties _expectedSecondaryDrawnCount;
    private static AutoCountProperties _expectedSecondaryNameCount;
    private static AutoCountProperties _secondarySearch90;
    private static AutoCountProperties _secondarySearch90Drawn;
    private static AutoCountProperties _secondarySearchCustom;
    private static AutoCountProperties _secondarySearchCustomDrawn;
    private static AutoCountProperties _secondarySearchOriginal;
    private static AutoCountProperties _secondarySearchOriginalDrawn;
    private static List<AutoCountProperties> data = JsonConvert.DeserializeObject<List<AutoCountProperties>>(File.ReadAllText(@"TestData/AutoCount/AutoCountProperties.json"));
    private AutoCountProperties _primarySearchName = data[1];
    private AutoCountProperties _rotation = data[6];
    private ValuesSliderAutoCount _sliderConfidence = JsonConvert.DeserializeObject<List<ValuesSliderAutoCount>>(File.ReadAllText(@"TestData/AutoCount/ValuesSliderAutoCount.json"))[0];

    #endregion Secondary Auto Count Data

    #region Toast Snackbar Data

    private static List<ToasterSnackBarMessaging> message = JsonConvert.DeserializeObject<List<ToasterSnackBarMessaging>>(File.ReadAllText(@"TestData/AutoCount/ToasterSnackBarMessaging.json"));
    private ToasterSnackBarMessaging toasterMessaging = message[1];

    #endregion Toast Snackbar Data

    #region Constructor Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private WaitHelper _waitHelper;

    #endregion Constructor Variables

    #region Constructor

    public CreateSecondaryAutoCountFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      LC_AssertHelper assertHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _secondarySearchOriginal = data[5];
      _secondarySearch90 = data[7];
      _secondarySearchCustom = data[16];
      _waitHelper = waitHelper;
      _secondarySearchOriginalDrawn = data[17];
      _secondarySearch90Drawn = data[18];
      _secondarySearchCustomDrawn = data[19];
    }

    #endregion Constructor

    [Then(@"the estimator validates secondary search is deleted")]
    public void ThenTheEstimatorValidatesSecondarySearchIsDeleted()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickDeleteSecondaryCountButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(toasterMessaging.deleteExistingAutoCountToaster, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the count of drawn secondary results")]
    public void ThenTheEstimatorValidatesTheCountOfDrawnSecondaryResults()
    {
      PointCoords[] xyPointCoords = { new(915, 275) };

      DrawSecondaryAutoCountResults(0);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedSecondaryDrawnCount.secondaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the returned secondary search result")]
    public void ThenTheEstimatorValidatesTheReturnedSecondarySearchResult()
    {
      _assertHelper.AutoCountSecondaryResultsAssertHelper(_expectedSecondaryNameCount);
    }

    [When(@"the estimator creates a secondary Auto Count with custom rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithCustomRotation()
    {
      _expectedSecondaryNameCount = _secondarySearchCustom;
      _expectedSecondaryDrawnCount = _secondarySearchCustomDrawn;

      CreateSecondaryAutoCount(_rotation.customRotation);
    }

    [When(@"the estimator creates a secondary Auto Count with ninety degree rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithNinetyDegreeRotation()
    {
      _expectedSecondaryNameCount = _secondarySearch90;
      _expectedSecondaryDrawnCount = _secondarySearch90Drawn;

      CreateSecondaryAutoCount(_rotation.ninetyDegreeRotation);
    }

    [When(@"the estimator creates a secondary Auto Count with original rotation")]
    public void WhenTheEstimatorCreatesASecondaryAutoCountWithOriginalRotation()
    {
      _expectedSecondaryNameCount = _secondarySearchOriginal;
      _expectedSecondaryDrawnCount = _secondarySearchOriginalDrawn;

      CreateSecondaryAutoCount(_rotation.originalRotation);
    }

    private void CreateSecondaryAutoCount(string rotationOption)
    {
      //createPrimaryAutoCount
      RectangleCoords xyRecCoords = new(510, 459, 558, 543 );

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(xyRecCoords, _primarySearchName.primaryAutoCountSearchName, _sliderConfidence.seventyPercent, _rotation.originalRotation);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();

      //createSecondaryAutoCount
      //int[] secondarySearchxyCoords = { 899, 242, 936, 307 };
      int[] secondarySearchxyCoords = { -26, -163, 11, -98 };
      _graphicalTakeoffAutoCountHelper.CreateNewSecondaryAutoCountSearchAreaWithParameters(secondarySearchxyCoords, _secondarySearchOriginal.secondaryAutoCountSearchName, rotationOption);
    }

    private void DrawSecondaryAutoCountResults(int index)
    {
      _graphicalTakeoffAutoCountPage.ClickOnReturnedSecondarySearchResult(index);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickDrawAndCloseButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _waitHelper.PowerNap("medium");
    }
  }
}
