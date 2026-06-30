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
      if (int.TryParse(scenarioText, out int versionCount))
      {
        _batchDrawingVersioningHelper.VerifyDrawingVersioningSuccessSnackBar(_drawingDataList[0].SnackBarMessage);

        int drawingIndex = versionCount > 1 ? 2 : 0;
        
        _batchDrawingVersioningHelper.VerifyDrawingVersion(_drawingDataList[drawingIndex], cardIndex: 0);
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
        _modelsPage.SelectModelCheckbox();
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
