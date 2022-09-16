<<<<<<< HEAD
=======
using MEP.automation.core.Helpers;
>>>>>>> develop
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

    // By Elements
    private By _drawingsLink = By.Id("menuDrawings");
    private By _takeoffLink = By.Id("menuGraphicalTakeoff");
    private By _settingsLink = By.Id("menuSettings");

    // IWebElement elements
    public IWebElement drawingsLink => WebDriver.FindElement(_drawingsLink);
    public IWebElement takeoffLink => WebDriver.FindElement(_takeoffLink);
    public IWebElement settingsLink => WebDriver.FindElement(_settingsLink);

    //Methods
    public void ClickDrawingsLink() => ActionsHelper.Click(drawingsLink);
    public void ClickTakeoffLink() => ActionsHelper.Click(takeoffLink);
    public void ClickSettingsLink() => ActionsHelper.Click(settingsLink);
  }
}

