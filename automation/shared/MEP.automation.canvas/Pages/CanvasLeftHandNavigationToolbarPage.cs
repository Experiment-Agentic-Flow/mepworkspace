using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasLeftHandNavigationToolbarPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public CanvasLeftHandNavigationToolbarPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byActualSizeButton = By.CssSelector("#sidePanelToolbar .side-bar:not(.toolbar-disabled) #canvasToolZoomActualSize");
    private By _byFitToWindowButton = By.Id("canvasToolFitToWindow");
    private By _byDisabledLeftHandNavigationToolBar = By.CssSelector("[class=\"side-bar toolbar-disabled vertical-center\"]");

    #endregion

    #region Methods

    public void ClickActualSizeButton() => ActionsHelper.Click(_byActualSizeButton);
    public void ClickFitToWindowButton() => ActionsHelper.Click(_byFitToWindowButton);
    public void WaitUntilInvisibilityOfDisabledLeftHandToolBar() => WaitHelper.WaitUntilElementIsInvisible(_byDisabledLeftHandNavigationToolBar);

    #endregion
  }
}
