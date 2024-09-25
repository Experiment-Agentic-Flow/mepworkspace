using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using Xunit.Sdk;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class DrawingRenameHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public DrawingRenameHelper(WebDriverManager webDriverManager, Spinners spinner)
    {
      _canvasAnnotationHelper = new CanvasAnnotationHelper(webDriverManager);
      _drawingsPage = new DrawingsPage(webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
      _spinner = spinner;
    }

    public void AutoRenameActiveDrawingCanvas(RectangleCoords xyCoordsDrawingName, RectangleCoords xyCoordsSheetNumber)
    {
      _graphicalTakeoffAnnotationPage.ClickDrawingRenameButtonCanvas();
      _graphicalTakeoffAnnotationPage.ClickAutoDrawingRenameMenuItem();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyCoordsDrawingName);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(xyCoordsSheetNumber);
      _graphicalTakeoffAnnotationPage.ClickContinueAutoRenameSidePanelButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickSelectAllDrawingsCheckBoxModalAutoRename();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _graphicalTakeoffAnnotationPage.ClickContinueAutoRenameModalButton();
      _graphicalTakeoffAnnotationPage.ClickRenameDrawingButton();
      _waitHelper.PowerNap("large");
    }

    public void ManualRenameActiveDrawingCanvas(string updatedDrawingName)
    {
      _graphicalTakeoffAnnotationPage.ClickDrawingRenameButtonCanvas();
      _graphicalTakeoffAnnotationPage.ClickManualDrawingRenameMenuItem();
      _graphicalTakeoffAnnotationPage.ClickDrawingRenameTextFieldCanvas();
      _graphicalTakeoffAnnotationPage.SendKeysDrawingRenameTextField(updatedDrawingName);
      _graphicalTakeoffAnnotationPage.ClickDrawingRenameCommitButtonCanvas();
      _waitHelper.PowerNap("large");
    }

    public void RenameDrawingOnDrawingsPage(string updatedDrawingName)
    {
      _drawingsPage.ClickDrawingNameByIndex(0);
      _drawingsPage.SendKeysDrawingRenameTextField(updatedDrawingName);
      _drawingsPage.ClickUploadedDateText(0);
      _waitHelper.PowerNap("medium");
    }
  }
}
