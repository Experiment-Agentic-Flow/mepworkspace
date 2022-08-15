using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;

namespace MEP.automation.graphicalTakeoff.Helper
{
 public class CanvasContextMenuHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    public CanvasContextMenuHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasContextMenuPage = new CanvasContextMenuPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
    }

    public void RightClickXyCoordClickContextMenuOption(int xCoord, int yCoord, string menuOption)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordRightClick(xCoord, yCoord);

      switch (menuOption)
      {
        case "addPoint":
          _canvasContextMenuPage.ClickAddPointContext();
          break;
        case "addToRun":
         _canvasContextMenuPage.ClickAddToRunContext();
          break;
        case "copy":
          _canvasContextMenuPage.ClickCopyContext();
          break;
        case "merge":
          _canvasContextMenuPage.ClickMergeContext();
          break;
        case "paste":
          _canvasContextMenuPage.ClickPasteContext();
          break;
        case "split":
          _canvasContextMenuPage.ClickSplitContext();
          break;
        case "undo":
          _canvasContextMenuPage.ClickUndoContext();
          break;
        default:
          break;
      }
    }

  }
}
