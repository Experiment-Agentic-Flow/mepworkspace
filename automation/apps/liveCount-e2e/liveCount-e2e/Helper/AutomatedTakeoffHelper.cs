using liveCount_e2e.Pages.AutomatedTakeoff;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class AutomatedTakeoffHelper
  {
    #region Private Variables

    private AutomatedTakeoffPage _automatedTakeoffPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;
    private Spinners _spinners;

    #endregion Private Variables

    #region Constructor

    public AutomatedTakeoffHelper
      (
      AutomatedTakeoffPage automatedTakeoffPage,
      CanvasAnnotationHelper canvasAnnotationHelper,
      DrawingsPage drawingsPage,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage,
      Spinners spinners
      )
    {
      _automatedTakeoffPage = automatedTakeoffPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _drawingsPage = drawingsPage;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _spinners = spinners;
    }

    #endregion Constructor

    public void AddMissingSymbolsHelper(PointCoords[] xyPointCoords)
    {
      _graphicalTakeoffAutoCountPage.ClickReviewOnDrawingButton();
      _graphicalTakeoffAutoCountPage.ClickAddMissedSymbolsToggle();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyPointCoords);
      _graphicalTakeoffAutoCountPage.ClickAddMissedSymbolsToggle();
    }

    public void RunAutomatedTakeoffProcessFromDrawingsPage()
    {
      _drawingsPage.ClickRunAutomatedTakeoffButton();
      _drawingsPage.WaitForVisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForInvisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForAutomatedTakeoffCompleteIcon();
    }

    public void PreparationAutomatedTakeoffFromScanSchedules(RectangleCoords scanScheadulesSearchxyCoords)
    {
      _drawingsPage.ClickAutomatedTakeoffButton();
      _automatedTakeoffPage.WaitUntilGenericSymbolRecognitionCheckboxesLoaded();
      _automatedTakeoffPage.DeselectAllGenericSymbolRecognitionCheckboxes();
      _automatedTakeoffPage.ClickAutomatedTakeoffScanSchedulesIcon();
      _automatedTakeoffPage.WaitUntilDrawingScanScheduleIsClickable();
      _automatedTakeoffPage.ClickSelectDrawingScanSchedules();
      _automatedTakeoffPage.WaitUntilScanSchedulesZoomOutButtonIsClickable();
      _automatedTakeoffPage.ClickScanSchedulesZoomOutButton();
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(scanScheadulesSearchxyCoords);
      _automatedTakeoffPage.ClickConfirmSelectionButton();
      _spinners.WaitForMepMiniBlueSpinnerToBeInvisible();
    }

    public void RunSecondarySearchForAutomatedTakeoff(RectangleCoords secondarySearchxyCoords, int index)
    {
      _graphicalTakeoffAutoCountPage.ClickSecondarySearchIcon(index);
      _canvasAnnotationHelper.ClickAndDragMouseFromTopLeftLocationToAnother(secondarySearchxyCoords);
      _graphicalTakeoffAutoCountPage.SendKeysCreateSearchNameFieldAutoCount("SecondaryAI");
      _graphicalTakeoffAutoCountPage.ClickRotationOptionDropdown();
      _graphicalTakeoffAutoCountPage.ClickRotationOption("Original Rotation");
      _graphicalTakeoffAutoCountPage.ClickCreateSecondarySearchButton();
      _graphicalTakeoffAutoCountPage.ClickToExpandAutomatedSearchResultPanel(0);
      _graphicalTakeoffAutoCountPage.WaitForVisibilityOfFirstReturnedSecondarySearchResultCount();
    }
  }
}
