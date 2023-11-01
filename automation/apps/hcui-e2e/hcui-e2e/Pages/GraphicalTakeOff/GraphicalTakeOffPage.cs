using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class GraphicalTakeOffPage : BasePageModel
  {
    public GraphicalTakeOffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCommitContextMenu = By.Id("commitRunMenuItem");

    #endregion By locators

    #region methods

    public void ClickCommitContextMenu() => ActionsHelper.Click(_byCommitContextMenu);

    #endregion methods
  }
}
