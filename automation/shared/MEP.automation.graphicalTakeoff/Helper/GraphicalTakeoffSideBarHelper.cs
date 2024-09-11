using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffSideBarHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private DrawingsPage _drawingsPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public GraphicalTakeoffSideBarHelper
      (
      CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
      DrawingsPage drawingsPage,
      Spinners spinner,
      WaitHelper waitHelper
      )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _drawingsPage = drawingsPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void LaunchCanvasSetActualSize()
    {
      try
      {
        _drawingsPage.ClickFirstDrawingThumbnail();
      }
      catch (StaleElementReferenceException)
      {
        // retry once if stale element (TODO: HON-23591)
        _drawingsPage.ClickFirstDrawingThumbnail();
      }
      try
      {
        _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      }
      catch (System.Exception)
      {
        _waitHelper.WaitUntilUrlContains("quantity-takeoff");
      }
      
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }

    public void LaunchCanvasSetFitToWindow()
    {
      try
      {
        _drawingsPage.ClickFirstDrawingThumbnail();
      }
      catch (StaleElementReferenceException)
      {
        // retry once if stale element (TODO: HON-23591)
        _drawingsPage.ClickFirstDrawingThumbnail();
      }

      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.WaitUntilInvisibilityOfDisabledLeftHandToolBar();
      _spinner.WaitForBigBlueSpinnerToBeVisible();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _canvasLeftHandNavigationToolbarPage.ClickFitToWindowButton();
    }
  }
}
