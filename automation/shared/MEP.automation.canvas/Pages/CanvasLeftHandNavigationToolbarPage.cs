using MEP.automation.core;
using OpenQA.Selenium;
using System;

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
    private By _byCanvasDrawingsList = By.Id("drawingsList");
    private By _byCanvasDrawingListDrawingName = By.ClassName("drawing-name");
    private By _byCanvasDrawingListDrawingScale = By.ClassName("scale-name");
    private By _byCanvasDrawingListDrawingStatus = By.ClassName("drawing-status");
    private By _byDisabledLeftHandNavigationToolBar = By.CssSelector("[class=\"side-bar toolbar-disabled vertical-center\"]");
    private By _byDrawingHasAnnotationsIcon = By.CssSelector("[src='assets/images/has_annotations.svg']");
    private By _byFitToWindowButton = By.Id("canvasToolFitToWindow");
    private By _byLeftHandDrawingsList = By.Id("drawing-list-panel");
    private By _bySecondaryDrawingWindowButton = By.Id("detachedWindow");
    

    #endregion

    #region Methods

    public void ClickActualSizeButton() => ActionsHelper.Click(_byActualSizeButton);
    public void ClickCanvasDrawingsList() => ActionsHelper.Click(_byCanvasDrawingsList);
    public void ClickFitToWindowButton() => ActionsHelper.Click(_byFitToWindowButton);
    public void ClickSecondaryDrawingWindowButton(int index) => ActionsHelper.Click(_bySecondaryDrawingWindowButton, index: index);
    public bool IsVisibleDrawingHasAnnotationsIcon() => ActionsHelper.IsElementVisible(_byDrawingHasAnnotationsIcon);
    public string ReturnTextCanvasDrawingListDrawingName() => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingName, index: 0);
    public string ReturnTextCanvasDrawingListDrawingScale(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingScale,index : index );
    public string ReturnTextCanvasDrawingListDrawingStatus(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingStatus, index: index);
    public void WaitUntilInvisibilityOfDisabledLeftHandToolBar() => WaitHelper.WaitUntilElementIsInvisible(_byDisabledLeftHandNavigationToolBar);
    public void WaitUntilVisibilityOfLeftHandDrawingList() => WaitHelper.WaitUntilElementIsVisible(_byLeftHandDrawingsList);
   
    #endregion
  }
}
