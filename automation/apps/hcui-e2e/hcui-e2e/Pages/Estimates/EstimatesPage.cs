using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;
using TechTalk.SpecFlow;
using MEP.automation.core.Helper;

namespace hcui_e2e.Pages.Estimates
{
  [Binding]
  public class EstimatesPage : BasePageModel
  {
    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    private IWebElement createEstimateButton => WebDriver.FindElement(By.Id("createEstimate"));
    public bool IsCreateEstimateButtonDisplayed => ActionsHelper.IsElementDisplayed(createEstimateButton);
  }
}
