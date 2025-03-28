using liveCount_e2e.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.Pen.BasicDraw
{
  [Binding]
  internal class BasicDrawPenFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _defaultStyleData;
    private static CommonAnnotationData _annotationType;
    private static CommonAnnotationData _updatedStyleData;
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private ContextMenu contextMenuOption = JsonConvert.DeserializeObject<List<ContextMenu>>(File.ReadAllText(@"TestData/ContextMenu.json"))[0];

    #endregion Common Annotation Data

    #region Private Variables

    private LC_AssertHelper _assertHelper;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuHelper _canvasContextMenuHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasSetupHelper _canvasSetupHelper;
    private PenHelper _penHelper;
    private bool _isMetric;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public BasicDrawPenFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasContextMenuHelper canvasContextMenuHelper,
     CanvasContextMenuPage canvasContextMenuPage,
     CanvasSetupHelper canvasSetupHelper,
     PenHelper penHelper,
     LC_AssertHelper assertHelper,
     ScenarioContext scenarioContext,
     WaitHelper waitHelper
     )
    {
      _assertHelper = assertHelper;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasContextMenuHelper = canvasContextMenuHelper;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasSetupHelper = canvasSetupHelper;
      _penHelper = penHelper;
      _waitHelper = waitHelper;
      _isMetric = scenarioContext.IsMetric();
      InitializeData();
    }

    private void InitializeData()
    {
      _defaultStyleData = common[15];
      _annotationType = common[23];
      _updatedStyleData = common[21];
    }

    #endregion Constructor

    #region Scenario: Draw a pen annotation on default layer and style, update style, copy paste and lock annotation

    [When(@"the estimator draws a pen annotation on default layer with default style")]
    public void WhenTheEstimatorDrawsAPenAnnotationOnDefaultLayerWithDefaultStyle()
    {
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _penHelper.DrawPenAnnotationOnLayerStyle("default");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _assertHelper.PenToolAssertHelper(_defaultStyleData, _annotationType);
    }

    [When(@"the estimator updates the pen style properties")]
    public void WhenTheEstimatorUpdatesThePenStyleProperties()
    {
      _penHelper.UpdatePenAnnotationStyleProperties();
      _assertHelper.PenToolAssertHelper(_updatedStyleData, _annotationType);
    }

    [Then(@"the estimator copy and pastes the pen annotation on the same drawing")]
    public void ThenTheEstimatorCopyAndPastesThePenAnnotationOnTheSameDrawing()
    {
      PointCoords[] deselectPenAnnotationCoords = { new(400, 400) };
      PointCoords[] selectPastedPenAnnotationCoords = { new(330, 330) };
      PointCoords[] selectPenAnnotationCoords = { new(85, 85) };

      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectPenAnnotationCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "copy");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deselectPenAnnotationCoords);
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(300, 300, "paste");
      _waitHelper.PowerNap("medium");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectPastedPenAnnotationCoords);
      _assertHelper.PenToolAssertHelper(_updatedStyleData, _annotationType);
    }

    [Then(@"the estimator locks the pen annotation via the context menu")]
    public void ThenTheEstimatorLocksThePenAnnotationViaTheContextMenu()
    {
      _canvasContextMenuHelper.RightClickXyCoordFromTopLeftClickContextMenuOption(85, 85, "lock");
      _canvasContextMenuHelper.LaunchContextMenu(85, 85);
      Assert.Equal(contextMenuOption.unlock, _canvasContextMenuPage.ReturnTextLockedAnnotation());
    }

    #endregion Scenario: Draw a pen annotation on default layer and style, update style, copy paste and lock annotation
  }
}
