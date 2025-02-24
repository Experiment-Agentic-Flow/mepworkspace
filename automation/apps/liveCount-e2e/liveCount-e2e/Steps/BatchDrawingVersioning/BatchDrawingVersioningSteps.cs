using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using liveCount_e2e.TestData.Drawings;
using MEP.automation.graphicalTakeoff.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.BatchDrawingVersioning
{
  [Binding]
  public class BatchDrawingVersioningSteps
  {
    #region Global / Private Variables

    private BatchDrawingVersioningHelper _batchDrawingVersioningHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CircleHelper _circleHelper;
    private GraphicalTakeoffSideBarHelper _graphicalTakeoffSideBarHelper;
    private ModelsPage _modelsPage;

    #endregion Global / Private Variables

    #region Test Data

    private List<Drawings> _drawingData = JsonConvert.DeserializeObject<List<Drawings>>(File.ReadAllText(@"TestData/Drawings/DrawingsData.json"));

    #endregion Test Data

    #region Constructor

    public BatchDrawingVersioningSteps(BatchDrawingVersioningHelper batchDrawingVersioningHelper, CanvasSetupHelper canvasSetupHelper, CircleHelper circleHelper,
      GraphicalTakeoffSideBarHelper graphicalTakeoffSideBarHelper, ModelsPage modelsPage)
    {
      _batchDrawingVersioningHelper = batchDrawingVersioningHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _circleHelper = circleHelper;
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

    [When(@"the estimator selects a drawing to version")]
    public void WhenTheEstimatorValidatesTheBatchDrawingIsCreated()
    {
      _batchDrawingVersioningHelper.ProcessBatchDrawingVersioning();
    }

    [Then(@"the drawing should be versioned successfully")]
    public void ThenTheDrawingsAreVersioned()
    {
      _batchDrawingVersioningHelper.VerifyDrawingVersioningSuccessSnackBar(_drawingData[0].SnackBarMessage);
      _batchDrawingVersioningHelper.VerifyDrawingVersions(_drawingData);
    }
  }
}
