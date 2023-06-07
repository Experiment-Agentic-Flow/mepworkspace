using MEP.automation.core;
using OpenQA.Selenium;

namespace vnui_e2e.Pages.TakeoffManager
{
  public class HeaderPage : BasePageModel
  {
    public HeaderPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Elements

    private By _byUserProfileButton = By.Id("userSettings");

    #endregion By Elements

    #region Methods

    public void WaitUntilUserProfileButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byUserProfileButton);

    #endregion Methods
  }
}
