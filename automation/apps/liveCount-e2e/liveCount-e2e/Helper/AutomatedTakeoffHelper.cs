using MEP.automation.core.Helpers;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;

namespace liveCount_e2e.Helper
{
  public class AutomatedTakeoffHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private DrawingsPage _drawingsPage;
    private GraphicalTakeoffAutoCountPage _graphicalTakeoffAutoCountPage;

    #endregion Private Variables

    #region Constructor

    public AutomatedTakeoffHelper
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      DrawingsPage drawingsPage,
      GraphicalTakeoffAutoCountPage graphicalTakeoffAutoCountPage
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;

      _drawingsPage = drawingsPage;
      _graphicalTakeoffAutoCountPage = graphicalTakeoffAutoCountPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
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
      _drawingsPage.ClickAutomatedTakeoffButton();
      _drawingsPage.ClickRunAutomatedTakeoffButton();
      _drawingsPage.WaitForVisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForInvisibilityOfAiScaleDetectionSpinner();
      _drawingsPage.WaitForAutomatedTakeoffCompleteIcon();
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
