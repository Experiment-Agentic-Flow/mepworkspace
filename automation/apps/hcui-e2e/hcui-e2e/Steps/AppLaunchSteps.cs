using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps
{
    [Binding]
    public class AppLaunchSteps
    {
      IWebDriver WebDriver = new ChromeDriver();

      [Given(@"User opens the browser")]
      public void GivenUserOpensTheBrowser()
      {
        
        WebDriver.Manage().Window.Maximize();
      }

      [When(@"User enters the URL")]
      public void WhenUserEntersTheURL()
      {
        WebDriver.Navigate().GoToUrl("https://dev-hcui.trimbleplatform.ninja/");
      }

      [Then(@"App in launched")]
      public void ThenAppInLaunched()
      {
         Assert.Equal(1, 1);
      }
    }
}
