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

    private By _byActiveDrawingSidePanel = By.CssSelector("[class=\"drawing-item-container active-drawing\"]");
    private By _byActualSizeButton = By.CssSelector("#sidePanelToolbar .side-bar:not(.toolbar-disabled) #canvasToolZoomActualSize");
    private By _byCanvasDrawingListDrawingName = By.ClassName("drawing-name");
    private By _byCanvasDrawingListDrawingScale = By.ClassName("scale-name");
    private By _byCanvasDrawingListDrawingStatus = By.CssSelector("#status-selector .drawing-status-badge-drop-down-label");
    private By _byCanvasDrawingsList = By.Id("drawingsList");
    private By _byCanvasPanButton = By.Id("canvasToolPan");
    private By _byCanvasSelectButton = By.Id("canvasToolSelect");
    private By _byCloseLeftHandPanelButton = By.Id("closeLeftCanvasPanelBtn");
    private By _byDisabledLeftHandNavigationToolBar = By.CssSelector("[class=\"side-bar toolbar-disabled vertical-center\"]");
    private By _byDrawingHasAnnotationsIcon = By.CssSelector("[src='assets/images/has_annotations.svg']");
    private By _byDrawingStatusDropdown = By.Id("status-selector");
    private By _byDrawingStatusDropdownOptions = By.CssSelector("[class=\"drawing-status-badge-drop-down-option\"]");
    private By _byDuplicatedNamedViewWarning = By.CssSelector("[class=\"theme-input-error-message\"]");
    private By _byEstimatingFiltersEnabledWarning = By.Id("estimating-filters-enabled-warning");
    private By _byFilterAnnotationsPanelButton = By.Id("filterAnnotations");
    private By _byFitToWindowButton = By.Id("canvasToolFitToWindow");
    private By _byLeftDrawingRotationButton = By.Id("btnRotateLeft");
    private By _byLeftHandDrawingsList = By.Id("drawing-list-panel");
    private By _byNamedViewDrawingName = By.Id("viewDrawingName");
    private By _byNamedViewsButton = By.Id("views");
    private By _byNamedViewsDeleteButton = By.CssSelector(".view-container .ticons.ticons-trash_outline");
    private By _byNamedViewsSaveButton = By.Id("btnSaveView");
    private By _byNamedViewsTextField = By.Id("view-name");
    private By _bySavedNamedViewRow = By.CssSelector("#viewListSection .view-container");
    private By _bySavedNamedViewText = By.CssSelector("[class=\"name\"]");
    private By _bySelectedDrawingStatus = By.CssSelector("#status-selector .drawing-status-badge-drop-down-label");

    #endregion By Locators

    #region Methods

    public void ClickActualSizeButton() => ActionsHelper.Click(_byActualSizeButton);

    public void ClickCanvasDrawingsList() => ActionsHelper.Click(_byCanvasDrawingsList);

    public void ClickCanvasPanButton() => ActionsHelper.Click(_byCanvasPanButton);

    public void ClickCanvasSelectButton() => ActionsHelper.Click(_byCanvasSelectButton);

    public void ClickCloseLeftHandSidePanelButton() => ActionsHelper.Click(_byCloseLeftHandPanelButton);

    public void ClickDeleteNamedViewButton(int index) => ActionsHelper.Click(_byNamedViewsDeleteButton, index: index);

    public void ClickDrawingStatusDropdown() => ActionsHelper.Click(_byDrawingStatusDropdown);

    public void ClickDrawingStatusDropdownOptions(int index) => ActionsHelper.Click(_byDrawingStatusDropdownOptions, index: index);

    public void ClickFilterAnnotationsPanelButton() => ActionsHelper.Click(_byFilterAnnotationsPanelButton);

    public void ClickFitToWindowButton() => ActionsHelper.Click(_byFitToWindowButton);

    public void ClickLeftDrawingRotationButton() => ActionsHelper.Click(_byLeftDrawingRotationButton);

    public void ClickNamedViewsButton() => ActionsHelper.Click(_byNamedViewsButton);

    public void ClickNamedViewsSaveButton() => ActionsHelper.Click(_byNamedViewsSaveButton);

    public void ClickNamedViewsTextField() => ActionsHelper.Click(_byNamedViewsTextField);

    public void ClickSavedNamedViewText(int index) => ActionsHelper.Click(_bySavedNamedViewText, index: index);

    public void ClickSecondaryDrawingWindowButton(int index) => ActionsHelper.Click(By.Id("detachedWindow" + index));

    public By GetDetachedDrawingButtonLocator(int windowNumber)
    {
      return By.Id($"detachedWindow{windowNumber}");
    }

    public bool IsVisibleActiveDrawingSidePanel() => ActionsHelper.IsElementVisible(_byActiveDrawingSidePanel);

    public bool IsVisibleDetachedDrawingButton(By locator) => ActionsHelper.IsElementVisible(locator);

    public bool IsVisibleDrawingHasAnnotationsIcon() => ActionsHelper.IsElementVisible(_byDrawingHasAnnotationsIcon);

    public void IsVisibleDuplicatedNamedViewWarning() => ActionsHelper.IsElementVisible(_byDuplicatedNamedViewWarning);

    public void MoveToNamedViewRow(int index) => ActionsHelper.MoveToElementByIndex(_bySavedNamedViewRow, index: index);

    public int ReturnCountOfAllCanvasDrawingListDrawingName() => ActionsHelper.ReturnCount(_byCanvasDrawingListDrawingName);

    public string ReturnSelectedDrawingStatus() => ActionsHelper.ReturnText(_bySelectedDrawingStatus);

    public string ReturnTextCanvasDrawingListDrawingName(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingName, index: index);

    public string ReturnTextCanvasDrawingListDrawingScale(int index) => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingScale, index: index);

    public string ReturnTextCanvasDrawingListDrawingStatus() => ActionsHelper.ReturnText(_byCanvasDrawingListDrawingStatus);

    public string ReturnTextDuplicatedNamedViewWarning() => ActionsHelper.ReturnText(_byDuplicatedNamedViewWarning);

    public string ReturnTextEstimatingFiltersEnabledWarning() => ActionsHelper.ReturnText(_byEstimatingFiltersEnabledWarning);

    public string ReturnTextNamedViewDrawingName(int index) => ActionsHelper.ReturnText(_byNamedViewDrawingName, index: index);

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

    public string ReturnTextSavedNamedView(int index) => ActionsHelper.ReturnAttributeValue(_bySavedNamedViewRow, "title", index: index);

    public void SendKeysNamedViewsTextField(string namedView) => ActionsHelper.SendKeys(_byNamedViewsTextField, namedView);

    public void WaitForVisibilityOfCloseLeftHandSidePanelButton() => ActionsHelper.IsElementDisplayed(_byCloseLeftHandPanelButton);

    public void WaitUntilInvisibilityOfDisabledLeftHandToolBar() => WaitHelper.WaitUntilElementIsInvisible(_byDisabledLeftHandNavigationToolBar);

    public void WaitUntilVisibilityOfLeftHandDrawingList() => WaitHelper.WaitUntilElementIsVisible(_byLeftHandDrawingsList);

    public void WaitUntilVisibilityOfSavedNamedViewRow() => WaitHelper.WaitUntilElementIsVisible(_bySavedNamedViewRow);

    #endregion Methods
  }
}
