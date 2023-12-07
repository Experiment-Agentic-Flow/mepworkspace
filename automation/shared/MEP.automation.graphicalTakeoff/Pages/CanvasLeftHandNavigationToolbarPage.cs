using MEP.automation.core;
using MEP.automation.drawingUpload.Pages;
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
    private By _byDuplicatedNamedViewWarning = By.CssSelector("[class=\"theme-input-error-message\"]");
    private By _byEstimatingFiltersEnabledWarning = By.Id("estimating-filters-enabled-warning");
    private By _byFitToWindowButton = By.Id("canvasToolFitToWindow");
    private By _byLeftDrawingRotationButton = By.Id("btnRotateLeft");
    private By _byLeftHandDrawingsList = By.Id("drawing-list-panel");
    private By _byNamedViewsButton = By.Id("views");
    private By _byNamedViewsCloseButton = By.Id("closePanel");
    private By _byNamedViewsSaveButton = By.Id("btnSaveView");
    private By _byNamedViewsTextField = By.Id("view-name");
    private By _bySavedNamedViewText = By.CssSelector("[class=\"name\"]");
    private By _bySecondaryDrawingWindowButton = By.Id("detachedWindow");
    private By _byFilterAnnotationsPanelButton = By.Id("filterAnnotations");


    #endregion

    #region Methods

    public void ClickActualSizeButton() => ActionsHelper.Click(_byActualSizeButton);
    public void ClickCanvasDrawingsList() => ActionsHelper.Click(_byCanvasDrawingsList);
    public void ClickFitToWindowButton() => ActionsHelper.Click(_byFitToWindowButton);
    public void ClickNamedViewsButton() => ActionsHelper.Click(_byNamedViewsButton);
    public void ClickNamedViewsCloseButton() => ActionsHelper.Click(_byNamedViewsCloseButton);
    public void ClickNamedViewsSaveButton() => ActionsHelper.Click(_byNamedViewsSaveButton);
    public void ClickNamedViewsTextField() => ActionsHelper.Click(_byNamedViewsTextField);
    public void ClickLeftDrawingRotationButton() => ActionsHelper.Click(_byLeftDrawingRotationButton);
    public void ClickSavedNamedViewText(int index) => ActionsHelper.Click(_bySavedNamedViewText, index: index);
    public void ClickSecondaryDrawingWindowButton(int index) => ActionsHelper.Click(_bySecondaryDrawingWindowButton, index: index);
    public bool IsVisibleDrawingHasAnnotationsIcon() => ActionsHelper.IsElementVisible(_byDrawingHasAnnotationsIcon);
    public string ReturnTextCanvasDrawingListDrawingName(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingName, index: index);
    public string ReturnTextCanvasDrawingListDrawingScale(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingScale, index: index);
    public string ReturnTextCanvasDrawingListDrawingStatus(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingStatus, index: index);
    public string ReturnTextSavedNamedView(int index) => ActionsHelper.ReturnText(_bySavedNamedViewText, index: index);
    public string ReturnTextDuplicatedNamedViewWarning() => ActionsHelper.ReturnText(_byDuplicatedNamedViewWarning);
    public int ReturnCountOfAllCanvasDrawingListDrawingName() => ActionsHelper.ReturnCount(_byCanvasDrawingListDrawingName);
    public string[] ReturnTextOfAllCanvasDrawingListDrawingName()
    {
      var count = ReturnCountOfAllCanvasDrawingListDrawingName();
      string[] drawingsNames = new string[count];

      for (var i = 0; i < count; i++)
      {
        drawingsNames[i] = ReturnTextCanvasDrawingListDrawingName(i).ToString();
      }
      return drawingsNames;
    }
    public void SendKeysNamedViewsTextField(string namedView) => ActionsHelper.SendKeys(_byNamedViewsTextField, namedView);
    public void WaitUntilInvisibilityOfDisabledLeftHandToolBar() => WaitHelper.WaitUntilElementIsInvisible(_byDisabledLeftHandNavigationToolBar);
    public void WaitUntilVisibilityOfLeftHandDrawingList() => WaitHelper.WaitUntilElementIsVisible(_byLeftHandDrawingsList);
    public void ClickFilterAnnotationsPanelButton() => ActionsHelper.Click(_byFilterAnnotationsPanelButton);

    public string ReturnTextEstimatingFiltersEnabledWarning() => ActionsHelper.ReturnText(_byEstimatingFiltersEnabledWarning);
    #endregion
  }
}
