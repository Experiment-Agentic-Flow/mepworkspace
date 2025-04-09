using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.AutoCount;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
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
    #region Common Annotation Data

    private static CommonAnnotationData _customStyleData;
    private static CommonAnnotationData _expectedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Secondary Auto Count Data

    private static AutoCountProperties _drawnCountPointDeleted;
    private static AutoCountProperties _drawnCountReviewOnDrawing;
    private static AutoCountProperties _expectedCountDeleted;
    private static AutoCountProperties _expectedSecondaryDrawnCount;
    private static AutoCountProperties _expectedSecondaryNameCount;
    private static AutoCountProperties _expectedUncountedSearchResults;
    private static AutoCountProperties _secondarySearch90;
    private static AutoCountProperties _secondarySearch90Drawn;
    private static AutoCountProperties _secondarySearchCustom;
    private static AutoCountProperties _secondarySearchCustomDrawn;
    private static AutoCountProperties _secondarySearchOriginal;
    private static AutoCountProperties _secondarySearchOriginalDrawn;
    private static AutoCountProperties _secondarySearchUncounted;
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
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasLayerHelper _canvasLayerHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasToasterPage _canvasToasterPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffAutoCountHelper _graphicalTakeoffAutoCountHelper;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private WaitHelper _waitHelper;

    #endregion Constructor Variables

    #region Constructor

    public CreateSecondaryAutoCountFeatureSteps
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasContextMenuHelper canvasContextMenuHelper,
      CanvasLayerHelper canvasLayerHelper,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSetupHelper canvasSetupHelper,
      CanvasToasterPage canvasToasterPage,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffAutoCountHelper graphicalTakeoffAutoCountHelper,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      HeaderPage headerPage,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      LC_AssertHelper assertHelper,
      SettingsStyleHelper settingsStyleHelper,
      WaitHelper waitHelper
      )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasLayerHelper = canvasLayerHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasToasterPage = canvasToasterPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffAutoCountHelper = graphicalTakeoffAutoCountHelper;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _headerPage = headerPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;

      _secondarySearchOriginal = data[5];
      _secondarySearch90 = data[7];
      _secondarySearchCustom = data[16];
      _secondarySearchOriginalDrawn = data[17];
      _secondarySearch90Drawn = data[18];
      _secondarySearchCustomDrawn = data[19];
      _secondarySearchUncounted = data[33];
      _customStyleData = common[16];
      _drawnCountReviewOnDrawing = data[34];
      _drawnCountPointDeleted = data[35];
    }

    #endregion Constructor

    [Given(@"the estimator deselects search secondary results via review on drawing")]
    public void GivenTheEstimatorDeselectsSearchSecondaryResultsViaReviewOnDrawing()
    {
      _expectedUncountedSearchResults = _secondarySearchUncounted;
      _expectedSecondaryDrawnCount = _drawnCountReviewOnDrawing;
      _expectedCountDeleted = _drawnCountPointDeleted;

      CreateSecondaryAutoCount(_rotation.originalRotation);
      CreateLayerStyleForAutoCountDraw();
      DrawSelectedSecondaryResultsReviewOnDrawing();
      Assert.Equal(_expectedUncountedSearchResults.primaryAutoCountSearchCount, _graphicalTakeoffAutoCountPage.ReturnTextReviewOnDrawingUncountedResults());
      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountModalReviewOnDrawing();
    }

    [Then(@"the estimator deletes a point and validates secondary count on auto count side panel")]
    public void ThenTheEstimatorDeletesAPointAndValidatesSecondaryCountOnAutoCountSidePanel()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(535, 648, "delete");
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _assertHelper.AutoCountSecondaryResultsAssertHelper(_expectedCountDeleted);
    }

    [Then(@"the estimator validates secondary search is deleted")]
    public void ThenTheEstimatorValidatesSecondarySearchIsDeleted()
    {
      PointCoords[] xyPointCoords = { new(75, 75) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _graphicalTakeoffAutoCountPage.ClickDeleteSecondaryCountButton();
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      Assert.Equal(toasterMessaging.deleteExistingAutoCountToaster, _canvasToasterPage.ReturnTextToasterMessageBox());
    }

    [Then(@"the estimator validates the count of drawn secondary results")]
    public void ThenTheEstimatorValidatesTheCountOfDrawnSecondaryResults()
    {
      PointCoords[] xyPointCoords = { new(930, 400) };

      DrawSecondaryAutoCountResults(0);
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedSecondaryDrawnCount.secondaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the count of draw secondary results by Review On Drawing")]
    public void ThenTheEstimatorValidatesTheCountOfDrawSecondaryResultsByReviewOnDrawing()
    {
      PointCoords[] xyPointCoords = { new(1266, 500) };
      _expectedStyleData = _customStyleData;

      _graphicalTakeoffAutoCountPage.ClickCloseAutoCountSidePanelButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _waitHelper.PowerNap("medium");
      _assertHelper.CanvasStylePropertiesAssertHelperNoLine(_expectedStyleData);
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(_expectedSecondaryDrawnCount.secondaryAutoCountSearchCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [Then(@"the estimator validates the returned secondary search result")]
    public void ThenTheEstimatorValidatesTheReturnedSecondarySearchResult()
    {
      _assertHelper.AutoCountSecondaryResultsAssertHelper(_expectedSecondaryNameCount);
      _graphicalTakeoffAutoCountPage.MoveToSecondarySearchResultCount();
      Assert.True(_graphicalTakeoffAutoCountPage.IsSearchAreaImageDisplayed());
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

    private void CreateLayerStyleForAutoCountDraw()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _settingsStyleHelper.CreateNewStyleWithParameters();
      _headerPage.ClickGoBackLink();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasLayerHelper.CreateCustomLayerWithAssociatedStyle();
    }

    private void CreateSecondaryAutoCount(string rotationOption)
    {
      RectangleCoords xyRecCoords = new(510, 459, 558, 543);
      int[] secondarySearchxyCoords = { -155, -330, 35, -150 };

      _canvasSetupHelper.CreateJobUploadDrawing("AutoCountDrawing1");
      _graphicalTakeoffAutoCountHelper.CreateNewPrimaryAutoCountSearchAreaWithParameters(xyRecCoords, _primarySearchName.primaryAutoCountSearchName, _sliderConfidence.seventyPercent, _rotation.originalRotation);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedPrimarySearchResults();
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

    private void DrawSelectedSecondaryResultsReviewOnDrawing()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("AutoCount");
      _graphicalTakeoffAutoCountPage.ClickToExpandPrimarySearchResultPanel();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickOnReturnedSecondarySearchResult(0);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountHelper.DeselectResultsReviewOnDrawing();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAutoCountPage.ClickAutoCountLayerDropdown();
      _graphicalTakeoffAutoCountPage.ClickSpecificRecordAutoCountLayerComboBox("LCN Auto Layer");
      _graphicalTakeoffAutoCountPage.ClickDrawAndContinueButton();
      // due to the amount of annotations being drawn, the wait time is increased
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
    }
  }
}
