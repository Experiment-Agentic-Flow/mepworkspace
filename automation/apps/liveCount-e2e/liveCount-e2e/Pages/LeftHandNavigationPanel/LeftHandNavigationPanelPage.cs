using MEP.automation.core.Helpers;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.LeftHandNavigationPanel
{
  [Binding]
  public class LeftHandNavigationPanelPage : BasePageModel
  {
    public LeftHandNavigationPanelPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byDocumentManagerLink = By.Id("menuDocumentManager");
    private By _drawingsLink = By.Id("menuDrawings");
    private By _quantityTakeoffLink = By.Id("menuQuantityTakeoff");
    private By _settingsLink = By.Id("menuSettings");
    private By _takeoffLink = By.Id("menuGraphicalTakeoff");

    #endregion By Locators

    #region Methods

    public void ClickByDocumentManagerLink() => ActionsHelper.Click(_byDocumentManagerLink);

    public void ClickDrawingsLink() => ActionsHelper.Click(_drawingsLink);

    public void ClickQuantityTakeoffLink() => ActionsHelper.Click(_quantityTakeoffLink);

    public void ClickSettingsLink() => ActionsHelper.Click(_settingsLink);

    public void ClickTakeoffLink() => ActionsHelper.Click(_takeoffLink);

    #endregion Methods
  }
}
