using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class DrawingRenameHelper
  {
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public DrawingRenameHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _drawingsPage = new DrawingsPage(_webDriverManager);
      _graphicalTakeoffAnnotationPage = new GraphicalTakeoffAnnotationPage(_webDriverManager);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    public void RenameActiveDrawingCanvas(string updatedDrawingName)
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
