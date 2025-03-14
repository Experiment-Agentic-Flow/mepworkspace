using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using liveCount_e2e.TestData.Drawings;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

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
      _modelsPage.SelectModelCheckbox();
    }

    [When(@"the estimator selects a drawing to version (.*) times")]
    public void WhenTheEstimatorSelectsADrawingToVersionTimes(int versionCount)
    {
      for (int i = 0; i < versionCount; i++)
      {
        _batchDrawingVersioningHelper.ProcessBatchDrawingVersioning();
      }
    }

    [Then(@"the validation error message (.*) should be displayed")]
    public void ThenTheValidationErrorMessageShouldBeDisplayed(string expectedErrorMessage)
    {
      string actualErrorMessage = _drawingsPage.ReturnValidationMessage();
      Assert.Equal(expectedErrorMessage, actualErrorMessage);
    }

    [When(@"the estimator choose to (.*) the name of the current drawing and previous drawing")]
    public void WhenTheEstimatorTheNameOfTheCurrentDrawingAndPreviousDrawing(string Action)
    {
      _batchDrawingVersioningHelper.UpdateDrawingNames(Action);
    }

    [Then(@"the drawing should be versioned successfully (.*) times")]
    public void ThenTheDrawingsAreVersionedSuccessfully(int versionCount)
    {
      _batchDrawingVersioningHelper.VerifyDrawingVersioningSuccessSnackBar(_drawingDataList[0].SnackBarMessage);

      List<int> drawingIndexes = versionCount > 1
          ? new List<int> { 2, 3, 4 }  // Reversioned case
          : new List<int> { 0, 1 };    // Normal versioning case

      var drawingsToVersion = drawingIndexes.Select(index => _drawingDataList[index]).ToList();

      _batchDrawingVersioningHelper.VerifyDrawingVersions(drawingsToVersion);
    }
  }
}
