using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class SettingsPage : BasePageModel
  {
    public SettingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byIntegrationSettingsTitle = By.Id("integrationSettingsTitle");
    private By _byNotificationSettingsHeaderTitle = By.Id("notificationSettingsHeaderTitle");
    private By _byNotificationSettingsTitle = By.Id("notificationSettingsTitle");
    private By _bySettingsPageTitle = By.Id("settingsTitle");

    #endregion By Locators

    #region Methods

    public string ReturnIntegrationSettingsTitle() => ActionsHelper.ReturnText(_byIntegrationSettingsTitle);

    public string ReturnNotificationSettingsHeaderTitle() => ActionsHelper.ReturnText(_byNotificationSettingsHeaderTitle);

    public string ReturnNotificationSettingsTitle() => ActionsHelper.ReturnText(_byNotificationSettingsTitle);

    public string ReturnSettingsPageTitle() => ActionsHelper.ReturnText(_bySettingsPageTitle);

    #endregion Methods
  }
}
