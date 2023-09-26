using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class DrawingRenameHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WaitHelper _waitHelper;
   
    public DrawingRenameHelper(WebDriverManager webDriverManager)
    {
      _canvasAnnotationHelper = new CanvasAnnotationHelper(webDriverManager);
      _drawingsPage = new DrawingsPage(webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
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

    public void AutoRenameActiveDrawingCanvas(int[] xyCoordsDrawingName, int[] xyCoordsSheetNumber)
    {

      _graphicalTakeoffAnnotationPage.ClickDrawingRenameButtonCanvas();
      _graphicalTakeoffAnnotationPage.ClickAutoDrawingRenameMenuItem();
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoordsDrawingName);
      _canvasAnnotationHelper.ClickAndDragMouseFromOneLocationToAnother(xyCoordsSheetNumber);
      _graphicalTakeoffAnnotationPage.ClickContinueAutoRenameSidePanelButton();
      _graphicalTakeoffAnnotationPage.ClickSelectAllDrawingsCheckBoxModalAutoRename();
      _graphicalTakeoffAnnotationPage.ClickContinueAutoRenameModalButton();
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.ClickRenameDrawingButton();
      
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
