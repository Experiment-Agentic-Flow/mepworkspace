using MEP.automation.core;
using MEP.automation.core.Pages;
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

    // By Elements
    private By _byAddPointContextMenu = By.Id("addPointMenuItem");
    private By _byAddToRunContextMenu = By.Id("addToRunMenuItem");
    private By _byCopyContextMenu = By.Id("copyMenuItem");
    private By _byMergeContextMenu = By.Id("mergeMenuItem");
    private By _byPasteContextMenu = By.Id("pasteMenuItem");
    private By _bySplitContextMenu = By.Id("splitMenuItem");
    private By _byUndoContextMenu = By.Id("undoInRunMenuItem");

    // IWebElement elements
    private IWebElement AddPointContext => WebDriver.FindElement(_byAddPointContextMenu);
    private IWebElement AddToRunContext => WebDriver.FindElement(_byAddToRunContextMenu);
    private IWebElement CopyContext => WebDriver.FindElement(_byCopyContextMenu);
    private IWebElement MergeContext => WebDriver.FindElement(_byMergeContextMenu);
    private IWebElement PasteContext => WebDriver.FindElement(_byPasteContextMenu);
    private IWebElement SplitContext => WebDriver.FindElement(_bySplitContextMenu);
    private IWebElement UndoContext => WebDriver.FindElement(_byUndoContextMenu);

    // IReadOnlyCollection<IWebElement> elements

    // Methods
    public void ClickAddPointContext() => ActionsHelper.Click(AddPointContext);
    public void ClickAddToRunContext() => ActionsHelper.Click(AddToRunContext);
    public void ClickCopyContext() => ActionsHelper.Click(CopyContext);
    public void ClickMergeContext() => ActionsHelper.Click(MergeContext);
    public void ClickPasteContext() => ActionsHelper.Click(PasteContext);
    public void ClickSplitContext() => ActionsHelper.Click(SplitContext);
    public void ClickUndoContext() => ActionsHelper.Click(UndoContext);
  }
}
