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
    private By _byUndoContextMenu = By.Id("undoInRunMenuItem");

    // IWebElement elements
    private IWebElement AddPointContext => WebDriver.FindElement(_byAddPointContextMenu);
    private IWebElement AddToRunContext => WebDriver.FindElement(_byAddToRunContextMenu);
    private IWebElement UndoContext => WebDriver.FindElement(_byUndoContextMenu);

    // IReadOnlyCollection<IWebElement> elements

    // Methods
    public void ClickAddPointContext() => ActionsHelper.Click(AddPointContext);
    public void ClickAddToRunContext() => ActionsHelper.Click(AddToRunContext);
    public void ClickUndoContext() => ActionsHelper.Click(UndoContext);
  }
}
