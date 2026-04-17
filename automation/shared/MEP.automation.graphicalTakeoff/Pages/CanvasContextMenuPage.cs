using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasContextMenuPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasContextMenuPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAddersContextMenu = By.Id("toggleAddersMenuItem");
    private By _byAddPointContextMenu = By.Id("addPointMenuItem");
    private By _byAddToRunContextMenu = By.Id("addToRunMenuItem");
    private By _byCancelRunContextMenu = By.Id("cancelRunMenuItem");
    private By _byCanvasContextMenu = By.CssSelector(".dx-menu-items-container");
    private By _byCommitContextMenu = By.Id("commitRunMenuItem");
    private By _byCopyContextMenu = By.Id("copyMenuItem");
    private By _byDeleteContextMenu = By.Id("deleteAnnotationMenuItem");
    private By _byElevationContextMenu = By.Id("toggleElevationMenuItem");
    private By _byFindInMeasurementSummaryContextMenu = By.Id("findInMeasurementSummaryMenuItem");
    private By _byLinkToEstimatingContextMenu = By.Id("contextLinkToEstimating");
    private By _byLockContextMenu = By.Id("annotationWorkspaceLock");
    private By _byMergeContextMenu = By.Id("mergeMenuItem");
    private By _byMultiPageContextMenu = By.Id("multiPageRunMenuItem");
    private By _byPasteContextMenu = By.Id("pasteMenuItem");
    private By _bySplitContextMenu = By.Id("splitMenuItem");
    private By _byUndoContextMenu = By.Id("undoInRunMenuItem");
    private By _byUnlockContextMenu = By.Id("annotationWorkspaceUnlock");
    private By _bySetAsEndPointContextMenu = By.Id("setAsEndpointMenuItem");
    private By _byConnectToEndPointContextMenu = By.Id("connectToEndpoint");

    #endregion By Locators

    #region Methods

    public void ClickAddersContextMenu() => ActionsHelper.Click(_byAddersContextMenu);

    public void ClickAddPointContextMenu() => ActionsHelper.Click(_byAddPointContextMenu);

    public void ClickAddToRunContextMenu() => ActionsHelper.Click(_byAddToRunContextMenu);

    public void ClickCancelRunContextMenu() => ActionsHelper.Click(_byCancelRunContextMenu);

    public void ClickCommitContextMenu() => ActionsHelper.Click(_byCommitContextMenu);

    public void ClickCopyContextMenu() => ActionsHelper.Click(_byCopyContextMenu);

    public void ClickDeleteContextMenu() => ActionsHelper.Click(_byDeleteContextMenu);

    public void ClickElevationContextMenu() => ActionsHelper.Click(_byElevationContextMenu);

    public void ClickFindInMeasurementSummaryContextMenu() => ActionsHelper.Click(_byFindInMeasurementSummaryContextMenu);

    public void ClickLinkToEstimatingContextMenu() => ActionsHelper.Click(_byLinkToEstimatingContextMenu);

    public void ClickLockContextMenu() => ActionsHelper.Click(_byLockContextMenu);

    public void ClickMergeContextMenu() => ActionsHelper.Click(_byMergeContextMenu);

    public void ClickMultiPageContextMenu() => ActionsHelper.Click(_byMultiPageContextMenu);

    public void ClickPasteContextMenu() => ActionsHelper.Click(_byPasteContextMenu);

    public void ClickSplitContextMenu() => ActionsHelper.Click(_bySplitContextMenu);

    public void ClickUndoContextMenu() => ActionsHelper.Click(_byUndoContextMenu);

    public bool IsContextMenuVisible() => ActionsHelper.IsElementVisible(_byCanvasContextMenu);

    public string ReturnTextLockedAnnotation() => ActionsHelper.ReturnText(_byUnlockContextMenu);

    public void WaitForVisibilityOfCanvasContextMenu() => WaitHelper.WaitUntilElementIsVisible(_byCanvasContextMenu);
    public void ClickSetAsEndPointContextMenu() => ActionsHelper.Click(_bySetAsEndPointContextMenu);

    public void ClickConnectToEndPointContextMenu() => ActionsHelper.Click(_byConnectToEndPointContextMenu);

    private By GetEndPointNameByText(string menuItemName) =>
    By.XPath($"//span[contains(@class, 'menu-item-text') and text()='{menuItemName}']");

    public void ClickConnectToEndPointMenuItem(string menuItemName)
    {
      var locator = GetEndPointNameByText(menuItemName);
      ActionsHelper.Click(locator);
    }
    public void WaitForInvisibilityOfCanvasContextMenu() => WaitHelper.WaitUntilElementIsInvisible(_byCanvasContextMenu);

    #endregion Methods
  }
}
