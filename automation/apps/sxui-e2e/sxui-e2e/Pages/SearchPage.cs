using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class SearchPage : BasePageModel
  {
    public SearchPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byItemsSelectedCount = By.Id("showSelectedSearchResultsCount");
    private By _bySearchMessage = By.Id("beginYourSearchMessage");
    private By _bySearchMessageTitle = By.Id("title");

    #endregion By Locators

    #region Methods

    public string ReturnItemSelectedCount() => ActionsHelper.ReturnText(_byItemsSelectedCount);

    public string ReturnStartMessage() => ActionsHelper.ReturnText(_bySearchMessage);

    public string ReturnStartMessageTitle() => ActionsHelper.ReturnText(_bySearchMessageTitle);

    #endregion Methods
  }
}
