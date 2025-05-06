using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Pages;
using OpenQA.Selenium.Interactions;
using System.Threading;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class LinkedViewHelper
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasContextMenuPage _canvasContextMenuPage;
    private CanvasDrawingDropdownPage _canvasDrawingDropdownPage;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasSnackbarPage _canvasSnackbarPage;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public LinkedViewHelper
      (
      CanvasAnnotationHelper canvasAnnotationHelper,
      CanvasDrawingDropdownPage canvasDrawingDropdownPage,
      CanvasContextMenuPage canvasContextMenuPage,
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      CanvasSnackbarPage canvasSnackbarPage,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      WaitHelper waitHelper
      )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasDrawingDropdownPage = canvasDrawingDropdownPage;
      _canvasContextMenuPage = canvasContextMenuPage;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasSnackbarPage = canvasSnackbarPage;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void CreateLinkedViewOnDifferentDrawing()
    {
      PointCoords[] linkedView1 = { new(300, 300) };
      PointCoords[] linkedView2 = { new(200, 200) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("LinkedView", linkedView1);
      _canvasDrawingDropdownPage.ClickDrawingDropdown();
      _canvasDrawingDropdownPage.ClickCanvasDrawingByIndex(1);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _canvasSnackbarPage.ClickSnackbarNextButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(linkedView2);
    }

    public void CreateLinkedViewOnSameDrawing()
    {
      PointCoords[] linkedView1 = { new(85, 85) };
      PointCoords[] linkedView2 = { new(200, 200) };

      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("LinkedView", linkedView1);
      _canvasSnackbarPage.ClickSnackbarNextButton();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(linkedView2);
    }

    public void VerifyContextMenuForLinkedView(int rightClickXCoord, int rightClickYCoord)
    {
      PointCoords[] deSelectCoords = { new(500, 500) };

      _canvasAnnotationHelper.MoveMouseToXYCoordFromTopLeftRightClick(rightClickXCoord, rightClickYCoord);
      Assert.True(_canvasContextMenuPage.IsContextMenuVisible());
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(deSelectCoords);
    }

    public void VerifyLinkedViewLinkText(PointCoords[] xyCoords, PointCoords[] xyCoords1, string linkedViewText)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyCoords);
      _waitHelper.PowerNap("large");
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyCoords1);
      _waitHelper.PowerNap("large");
      _graphicalTakeoffAnnotationPage.IsDisplayedLinkedViewLinkText();
      _waitHelper.PowerNap("large");
      Assert.Equal(linkedViewText, _graphicalTakeoffAnnotationPage.ReturnTextLinkedViewLinkText());
    }
  }
}
