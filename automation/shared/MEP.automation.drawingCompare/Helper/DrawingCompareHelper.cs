using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;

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

    private void ManualAlignDrawings(int[] xyCoords1, int[] xyCoords2)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _drawingComparePage.ClickManualAlignmentNextButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
      _drawingComparePage.ClickManualAlignmentNextButton();
      WaitForDrawingCompareSpinner();
    }

    public void PerformBasicDrawingCompareAutoManualAlignment(string alignmentOption, int[] xyCoords1, int[] xyCoords2)
    {
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickCompareToDrawingByIndex(0);
      _drawingComparePage.ClickModalCompareDrawingButton();
      WaitForDrawingCompareSpinner();
      switch (alignmentOption)
      {
        case "autoAlignment":
          _drawingComparePage.ClickCopyAllAnnotationsButton();
          WaitForDrawingCompareSpinner();
          break;

        case "manualAlignment":
          _drawingComparePage.ClickManualAlignmentButton();
          ManualAlignDrawings(xyCoords1, xyCoords2);
          _drawingComparePage.ClickCopyAllAnnotationsButton();
          WaitForDrawingCompareSpinner();
          break;

        default:
          break;
      }
      _canvasToasterPage.WaitForVisibilityOfToasterMessageBox();
      _canvasToasterPage.WaitForInvisibilityOfToasterMessageBox();
    }

  }
}
