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

    // By Elements
    private By _byAddersContextMenu = By.Id("toggleAddersMenuItem");
    private By _byAddPointContextMenu = By.Id("addPointMenuItem");
    private By _byAddToRunContextMenu = By.Id("addToRunMenuItem");
    private By _byCancelRunContextMenu = By.Id("cancelRunMenuItem");
    private By _byCanvasContextMenu = By.CssSelector("[class=\"dx-submenu\"]");
    private By _byCopyContextMenu = By.Id("copyMenuItem");
    private By _byDeleteContextMenu = By.Id("deleteAnnotationMenuItem");
    private By _byElevationContextMenu = By.Id("toggleElevationMenuItem");
    private By _byMergeContextMenu = By.Id("mergeMenuItem");
    private By _byMultiPageContextMenu = By.Id("multiPageRunMenuItem");
    private By _byPasteContextMenu = By.Id("pasteMenuItem");
    private By _bySplitContextMenu = By.Id("splitMenuItem");
    private By _byUndoContextMenu = By.Id("undoInRunMenuItem");
   
    // IWebElement elements
    private IWebElement AddersContextMenu => WebDriver.FindElement(_byAddersContextMenu);
    private IWebElement AddPointContextMenu => WebDriver.FindElement(_byAddPointContextMenu);
    private IWebElement AddToRunContextMenu => WebDriver.FindElement(_byAddToRunContextMenu);
    private IWebElement CancelRunContextMenu => WebDriver.FindElement(_byCancelRunContextMenu);
    private IWebElement CanvasContextMenu => WebDriver.FindElement(_byCanvasContextMenu);
    private IWebElement CopyContextMenu => WebDriver.FindElement(_byCopyContextMenu);
    private IWebElement DeleteContextMenu => WebDriver.FindElement(_byDeleteContextMenu);
    private IWebElement ElevationContextMenu => WebDriver.FindElement(_byElevationContextMenu);
    private IWebElement MergeContextMenu => WebDriver.FindElement(_byMergeContextMenu);
    private IWebElement MultiPageContextMenu => WebDriver.FindElement(_byMultiPageContextMenu);
    private IWebElement PasteContextMenu => WebDriver.FindElement(_byPasteContextMenu);
    private IWebElement SplitContextMenu => WebDriver.FindElement(_bySplitContextMenu);
    private IWebElement UndoContextMenu => WebDriver.FindElement(_byUndoContextMenu);
    
    // Methods
    public void ClickAddersContextMenu() => ActionsHelper.Click(AddersContextMenu);
    public void ClickAddPointContextMenu() => ActionsHelper.Click(AddPointContextMenu);
    public void ClickAddToRunContextMenu() => ActionsHelper.Click(AddToRunContextMenu);
    public void ClickCancelRunContextMenu() => ActionsHelper.Click(CancelRunContextMenu);
    public void ClickCopyContextMenu() => ActionsHelper.Click(CopyContextMenu);
    public void ClickDeleteContextMenu() => ActionsHelper.Click(DeleteContextMenu);
    public void ClickElevationContextMenu() => ActionsHelper.Click(ElevationContextMenu);
    public void ClickMergeContextMenu() => ActionsHelper.Click(MergeContextMenu);
    public void ClickMultiPageContextMenu() => ActionsHelper.Click(MultiPageContextMenu);
    public void ClickPasteContextMenu() => ActionsHelper.Click(PasteContextMenu);
    public void ClickSplitContextMenu() => ActionsHelper.Click(SplitContextMenu);
    public void ClickUndoContextMenu() => ActionsHelper.Click(UndoContextMenu);
    public void WaitForVisibilityOfCanvasContextMenu() => WaitHelper.WaitUntilElementIsVisible(_byCanvasContextMenu);
    
  }
}
