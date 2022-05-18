using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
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

    //Elements
    private IWebElement DrawingsLink => WebDriver.FindElement(By.Id("menuDrawings"));
    private IWebElement TakeoffLink => WebDriver.FindElement(By.Id("menuGraphicalTakeoff"));

    //Methods
    public void ClickDrawingsLink() => ActionsHelper.Click(DrawingsLink);
    public void ClickTakeoffLink() => ActionsHelper.Click(TakeoffLink);

  }
}

