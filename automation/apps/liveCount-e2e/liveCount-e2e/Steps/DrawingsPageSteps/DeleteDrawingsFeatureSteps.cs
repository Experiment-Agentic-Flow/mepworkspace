using liveCount_e2e.Helper;
using liveCount_e2e.TestData.AlertMessages;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using OpenQA.Selenium;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.DrawingsPageSteps
{
  [Binding]
  internal class DeleteDrawingsFeatureSteps
  {
    #region Private Variables

    private CanvasSetupHelper _canvasSetupHelper;
    private DebugToolsSidePanelHelper _debugToolsSidePanelHelper;
    private DrawingsHelper _drawingsHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private Alerts alertMessages = JsonConvert.DeserializeObject<List<Alerts>>(File.ReadAllText(@"TestData/AlertMessages/AlertMessages.json"))[0];

    #endregion Data

    #region Constructor

    public DeleteDrawingsFeatureSteps
    (
      CanvasSetupHelper canvasSetupHelper,
      DebugToolsSidePanelHelper debugToolsSidePanelHelper,
      DrawingsPage drawingsPage,
      DrawingsHelper drawingsHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      WaitHelper waitHelper
    )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _debugToolsSidePanelHelper = debugToolsSidePanelHelper;
      _drawingsPage = drawingsPage;
      _drawingsHelper = drawingsHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the drawing deletion completes")]
    public void ThenTheEstimatorValidatesTheDrawingDeletionCompletes()
    {
      _drawingsPage.WaitForNoDrawingsMessage();
    }

    [Then(@"the estimator validates the drawing deletion is restricted")]
    public void ThenTheEstimatorValidatesTheDrawingDeletionIsRestricted()
    {
      _drawingsPage.WaitForTextDrawingRestrictedPrompt(
        "You cannot delete the selected drawing(s) because there are takeoffs or annotations already associated with " +
        "one or more of the selected drawings. Please delete all annotations from the drawing in order to delete the " +
        "drawing");
    }

    [When(@"the estimator deletes a drawing with annotations")]
    public void WhenTheEstimatorDeletesADrawingWithAnnotations()
    {
      PointCoords[] xyPointCoords = {
        new(85, 85),
        new(200, 200)
      };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _debugToolsSidePanelHelper.DrawBasicLinkedAnnotation("Length", xyPointCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _waitHelper.WaitUntilAllElementsArePresent(By.CssSelector("[data-test-id=\"has-annotations-icon\"]"));
      _drawingsHelper.DeleteDrawings();
    }

    [When(@"the estimator deletes a drawing with no annotations")]
    public void WhenTheEstimatorDeletesADrawingWithNoAnnotations()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickDrawingsLink();
      _drawingsHelper.DeleteDrawings();
      _drawingsPage.ClickConfirmDrawingDeleteButton();
    }
  }
}
