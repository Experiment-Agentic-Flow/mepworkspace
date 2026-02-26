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
    private By _byActualSizeButton = By.CssSelector("#canvasNavigationToolbar button[data-test-id='canvasToolZoomActualSize']");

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
      _drawingsPage.ClickFirstDrawingThumbnail();

      try
      {
        _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      }
      catch (System.Exception)
      {
        _waitHelper.WaitUntilUrlContains("quantity-takeoff");
      }
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _waitHelper.WaitUntilElementIsVisible(_byActualSizeButton);
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
    }
  }
}
