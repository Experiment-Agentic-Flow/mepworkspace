using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using System.Threading;

namespace MEP.automation.drawingCompare.Helper
{
  public class DrawingCompareHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingComparePage _drawingComparePage;

    public DrawingCompareHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _canvasToasterPage = new CanvasToasterPage(_webDriverManager);
      _drawingComparePage = new DrawingComparePage(_webDriverManager);
    }
    private void WaitForDrawingCompareSpinner()
    {
      _drawingComparePage.WaitForVisibilityOfDrawingCompareSpinner();
      _drawingComparePage.WaitForInvisibilityOfDrawingCompareSpinner();
    }

    private void ManualAlignDrawings()
    {
      int[] xyCoords = { 689, 30, 1266, 838 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _drawingComparePage.ClickManualAlignmentNextButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _drawingComparePage.ClickManualAlignmentNextButton();
      WaitForDrawingCompareSpinner();
    }

    public void PerformBasicDrawingCompareAutoManualAlignment(string alignmentOption)
    {
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickCompareToDrawingByIndex(0);
      _drawingComparePage.ClickModalCompareDrawingButton();
      WaitForDrawingCompareSpinner();
      switch (alignmentOption)
      {
        case "autoAlignment":
          _drawingComparePage.ClickCopyAllAnnotationsButton();
          break;

        case "manualAlignment":
          _drawingComparePage.ClickManualAlignmentButton();
          ManualAlignDrawings();
          _drawingComparePage.ClickCopyAllAnnotationsButton();
          break;

        default:
          break;
      }
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }
  }
}
