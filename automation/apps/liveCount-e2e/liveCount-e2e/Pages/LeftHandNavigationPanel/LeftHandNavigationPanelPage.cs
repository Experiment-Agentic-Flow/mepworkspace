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

    private By _drawingsLink = By.Id("menuDrawings");
    private By _takeoffLink = By.Id("menuGraphicalTakeoff");
    private By _settingsLink = By.Id("menuSettings");
    private By _quantityTakeoffLink = By.Id("menuQuantityTakeoff");

    #endregion

    #region Methods

    public void ClickDrawingsLink() => ActionsHelper.Click(_drawingsLink);
    public void ClickTakeoffLink() => ActionsHelper.Click(_takeoffLink);
    public void ClickSettingsLink() => ActionsHelper.Click(_settingsLink);
    public void ClickQuantityTakeoffLink() => ActionsHelper.Click(_quantityTakeoffLink);

    #endregion
  }
}

