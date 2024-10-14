using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.core.Values;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.Helper;
using MEP.automation.graphicalTakeoff.TestData.DefaultDrawingScales;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.graphicalTakeoff.Pages;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  internal class DrawingsPageSetScaleFeatureSteps
  {
    #region Private Variables

    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private static List<DefaultDrawingScales> scales = JsonConvert.DeserializeObject<List<DefaultDrawingScales>>(File.ReadAllText(@"TestData/DefaultDrawingScales/DefaultDrawingScales.json"));
    private bool _isMetric;
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    private DefaultDrawingScales imperialDefaultScales = scales[0];
    private DefaultDrawingScales imperialScales = scales[2];
    private DefaultDrawingScales metricDefaultScales = scales[1];
    private DefaultDrawingScales metricScales = scales[3];

    #endregion Data

    #region Constructor

    public DrawingsPageSetScaleFeatureSteps
    (
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      ScenarioContext scenarioContext,
      WaitHelper waitHelper
    )
    {
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _isMetric = scenarioContext.IsMetric();
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"Scale assigned to multiple drawings is retained for (.*)")]
    public void ThenScaleAssignedToMultipleDrawingsIsRetainedFor(string unitOfMeasure)
    {
      _waitHelper.PowerNap("large");
      string scaleText = UnitOfMeasureUtils.IsMetric(unitOfMeasure)
        ? metricScales.oneTo500
        : imperialScales.oneEighthToOne;
      _drawingsPage.WaitForDrawingScaleTextToBeVisibleInRow(scaleText, 0);
      _drawingsPage.WaitForDrawingScaleTextToBeVisibleInRow(scaleText, 1);
      _drawingsPage.WaitForDrawingScaleTextToBeVisibleInRow(scaleText, 2);
      _drawingsPage.WaitForDrawingScaleTextToBeVisibleInRow(scaleText, 3);
    }

    [Then(@"Scale assigned to single drawing for (.*) is retained")]
    public void ThenScaleAssignedToSingleDrawingForIsRetained(string unitOfMeasure)
    {
      string scaleText = UnitOfMeasureUtils.IsMetric(unitOfMeasure)
        ? metricScales.oneTo500
        : imperialScales.oneEighthToOne;
      _drawingsPage.WaitForDrawingScaleTextToBeVisibleInRow(scaleText, 0);
    }

    [Then(@"The default list of (.*) scales is present")]
    public void ThenTheDefaultListOfScalesIsPresent(string unitOfMeasure)
    {
      _drawingsPage.ClickDrawingScaleDropdownByIndex(0);

      var expectedScales = UnitOfMeasureUtils.IsMetric(unitOfMeasure)
        ? metricDefaultScales.metricDefaultScales
        : imperialDefaultScales.imperialDefaultScale;

      Assert.Equal(expectedScales, _drawingsHelper.ReturnTextDrawingPageScaleDropdownOptions());
    }

    [Then(@"The set scale button is disabled")]
    public void ThenTheSetScaleButtonIsDisabled()
    {
      Assert.True(_drawingsPage.IsSetScaleButtonDisabledVisible());
    }

    [When(@"the estimator expands the Scale dropdown")]
    public void WhenIExpandTheScaleDropdown()
    {
      _drawingsPage.ClickDrawingScaleDropdownByIndex(1);
    }

    [When(@"the estimator leaves and then returns to the Drawings page")]
    public void WhenILeaveAndThenReturnToTheDrawingsPage()
    {
      _leftHandNavigationPanelPage.ClickTakeoffLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
    }

    [When(@"the estimator sets scale for all drawings for (.*)")]
    public void WhenTheEstimatorSetsScaleForAllDrawingsFor(string unitOfMeasure)
    {
      int index = UnitOfMeasureUtils.IsMetric(unitOfMeasure) ? 13 : 26;
      _drawingsHelper.SetSingleScaleMultipleDrawings(index);
    }

    [When(@"the estimator uploads multiple page drawing")]
    public void WhenTheEstimatorUploadsMultiplePageDrawing()
    {
      _drawingsHelper.UploadDrawingsAndWaitToBeUploaded(new List<(string fileName, FileExtension)>
      {
        (drawings.multiPageDrawing1, FileExtension.Png),
        (drawings.multiPageDrawing2, FileExtension.Png),
        (drawings.multiPageDrawing3, FileExtension.Png),
        (drawings.multiPageDrawing4, FileExtension.Png),
      });
    }

    [When(@"the estimator uploads single page drawing")]
    public void WhenTheEstimatorUploadsSinglePageDrawing()
    {
      _drawingsHelper.UploadAnyDrawing(drawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawings.singlePageDrawing);
    }
  }
}
