using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using liveCount_e2e.TestData.Drawings;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;
using static liveCount_e2e.Helper.BatchDrawingVersioningHelper;

namespace liveCount_e2e.Steps.BatchDrawingVersioning
{
  [Binding]
  public class BatchDrawingVersioningSteps
  {
    #region Global / Private Variables

    private BatchDrawingVersioningHelper _batchDrawingVersioningHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CircleHelper _circleHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ModelsPage _modelsPage;

    #endregion Global / Private Variables

    #region Test Data

    private List<Drawings> _drawingDataList = JsonConvert.DeserializeObject<List<Drawings>>(File.ReadAllText(@"TestData/Drawings/DrawingsData.json"));

    #endregion Test Data

    #region Constructor

    public BatchDrawingVersioningSteps(BatchDrawingVersioningHelper batchDrawingVersioningHelper, CanvasSetupHelper canvasSetupHelper, CircleHelper circleHelper,
     DrawingsPage drawingsPage, GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, ModelsPage modelsPage)
    {
      _batchDrawingVersioningHelper = batchDrawingVersioningHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _circleHelper = circleHelper;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffSideBarHelper = graphicalTakeoffSideBarHelper;
      _modelsPage = modelsPage;
    }

    #endregion Constructor

    [Given(@"the estimator uploads multiple drawings to create a batch drawing")]
    public void GivenTheEstimatorUploadsMultipleDrawingsToCreateABatchDrawing()
    {
      _canvasSetupHelper.CreateJobUploadMultipleDrawings();
      _graphicalTakeoffSideBarHelper.LaunchCanvasSetActualSize();
      _circleHelper.DrawCircleOnLayerStyle("default");
      _batchDrawingVersioningHelper.NavigateToDrawingsAndVerifyAnnotations();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _drawingsPage.ClickSelectAllDrawingsCheckBox();
      _modelsPage.SelectModelCheckbox();
    }

    [Given(@"the estimator uploads multiple drawings and selects a drawing to version (.*) times")]
    public void GivenTheEstimatorUploadsMultipleDrawingsAndSelectsADrawingToVersionTimes(int versionCount)
    {
      GivenTheEstimatorUploadsMultipleDrawingsToCreateABatchDrawing();
      WhenTheEstimatorSelectsADrawingToVersionTimes(versionCount);
    }

    [Then(@"the drawing should be versioned successfully (.*) times")]
    [Then(@"the version number of the drawing should (.*) successfully")]
    public void ThenTheDrawingsAreVersionedSuccessfully(string scenarioText)
    {
      List<int> drawingIndexes;
      List<Drawings> drawingsToVersion;

      // Check if the scenarioText is a number
      if (int.TryParse(scenarioText, out int versionCount))
      {
        _batchDrawingVersioningHelper.VerifyDrawingVersioningSuccessSnackBar(_drawingDataList[0].SnackBarMessage);

        drawingIndexes = versionCount > 1
            ? new List<int> { 2, 3, 4 }  // Reversioned case
            : new List<int> { 0, 1 };    // Normal versioning case

        drawingsToVersion = drawingIndexes.Select(index => _drawingDataList[index]).ToList();
        _batchDrawingVersioningHelper.VerifyDrawingVersions(drawingsToVersion);
      }
      else
      {
        _drawingsPage.ClickHidePreviousVersionsButton();

        switch (scenarioText.ToLower())
        {
          case "duplicate":
            drawingsToVersion = new List<Drawings> { _drawingDataList[5], _drawingDataList[6] };
            break;

          case "edit":
            drawingsToVersion = new List<Drawings> { _drawingDataList[7], _drawingDataList[8] };
            break;

          default:
            throw new ArgumentException("Invalid scenario. Please provide 'duplicate' or 'edit'.");
        }

        _batchDrawingVersioningHelper.VerifyDrawingVersions(drawingsToVersion);
      }
    }

    [Then(@"the validation error message (.*) should be displayed")]
    public void ThenTheValidationErrorMessageShouldBeDisplayed(string expectedErrorMessage)
    {
      string actualErrorMessage = _drawingsPage.ReturnValidationMessage();
      Assert.Equal(expectedErrorMessage, actualErrorMessage);
    }

    [When(@"the estimator choose to (.*) the version number of the current drawing and previous drawing")]
    public void WhenTheEstimatorChooseToDuplicateTheVersionNumberOfTheCurrentDrawingAndPreviousDrawing(VersioningActionType ActionType)
    {
      _batchDrawingVersioningHelper.UpdateVersionNumbers(ActionType);
    }

    [When(@"the estimator selects a drawing to version (.*) times")]
    public void WhenTheEstimatorSelectsADrawingToVersionTimes(int versionCount)
    {
      for (int i = 0; i < versionCount; i++)
      {
        _batchDrawingVersioningHelper.ProcessBatchDrawingVersioning();
      }
    }

    [When(@"the estimator choose to (.*) the name of the current drawing and previous drawing")]
    public void WhenTheEstimatorTheNameOfTheCurrentDrawingAndPreviousDrawing(string Action)
    {
      _batchDrawingVersioningHelper.UpdateDrawingNames(Action);
    }
  }
}
