using MEP.automation.core;
using System;
using TechTalk.SpecFlow;

namespace vnui_e2e.Steps.Login
{
  [Binding]
  public class LoginStepDefinitions
  {
    private WebDriverManager _webDriverManager;

    public LoginStepDefinitions(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    [Given(@"the (.*) has logged in")]
    public void GivenTheEstimatorHasLoggedIn(string estimator)
    {
      _webDriverManager.SwitchWebDriver(estimator);
    }

  }
}
