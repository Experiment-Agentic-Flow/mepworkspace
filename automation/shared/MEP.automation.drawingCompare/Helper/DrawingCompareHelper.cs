using MEP.automation.drawingCompare.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core.Pages;
using MEP.automation.core.Helpers;
using Xunit;

namespace MEP.automation.drawingCompare.Helper
{
  public class DrawingCompareHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasToasterPage _canvasToasterPage;
    private DrawingComparePage _drawingComparePage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public DrawingCompareHelper(WebDriverManager WebDriverManager, Spinners spinner, WaitHelper waitHelper)
    {
      _webDriverManager = WebDriverManager;
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _canvasToasterPage = new CanvasToasterPage(_webDriverManager);
      _drawingComparePage = new DrawingComparePage(_webDriverManager);
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    public void CreateSavedOverlayNoCompare()
    {
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickCompareToDrawingsButton();
      _waitHelper.PowerNap("large");
      _drawingComparePage.ClickCompareToDrawingByIndex(0);
      _drawingComparePage.ClickModalCompareDrawingButton();
      WaitForDrawingCompareSpinner();
      _drawingComparePage.ClickCreateSavedOverlaySaveButton();
      _drawingComparePage.ClickSavedOverlaySaveButton();
      _drawingComparePage.ClickExitButton();
    }

    public void OverwriteSavedOverlay()
    {
      _waitHelper.PowerNap("large");
      //_drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickCompareDrawingsButtonExisting();
      _waitHelper.PowerNap("large");
      _drawingComparePage.ClickCompareToDrawingByIndex(0);
      _drawingComparePage.ClickModalCompareDrawingButton();
      WaitForDrawingCompareSpinner();
      _drawingComparePage.ClickCreateSavedOverlaySaveButton();
      Assert.Equal("Please enter a unique name", _drawingComparePage.ReturnTextSavedOverlayNameValidation());
      _drawingComparePage.SendKeysSavedOverlay("NewOverlay");
      _drawingComparePage.ClickSavedOverlaySaveButton();
      _drawingComparePage.ClickSavedOverlayNameOverwriteOKButton();
      _drawingComparePage.ClickExitButton();
    }

    public void PerformBasicDrawingCompareAutoManualAlignment(string alignmentOption)
    {
      _drawingComparePage.ClickCanvasDrawingCompareButton();
      _drawingComparePage.ClickCompareToDrawingsButton();
      _waitHelper.PowerNap("large");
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

    private void ManualAlignDrawings()
    {
      int[] xyCoords = { -224, -379, 326, 90 };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _drawingComparePage.ClickManualAlignmentNextButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _drawingComparePage.ClickManualAlignmentNextButton();
      WaitForDrawingCompareSpinner();
    }

    private void WaitForDrawingCompareSpinner()
    {
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
    }
  }
}
