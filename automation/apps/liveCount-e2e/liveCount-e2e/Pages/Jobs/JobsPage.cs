using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace liveCount_e2e.Pages
{
  [Binding]

  public class JobsPage : BasePageModel
    {
      public JobsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

      //Elements
      private IReadOnlyCollection<IWebElement> AllEstimatesDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
      private IWebElement CreateJobButton => WebDriver.FindElement(By.Id("createEstimate"));
      private IWebElement DeleteJobButton => WebDriver.FindElement(By.Id("deleteButton"));

      //Methods
      public int CountOfAllEstimatesDisplayed() => AllEstimatesDisplayed.Count;
      public void ClickFirstEstimateDisplayed() => AllEstimatesDisplayed.ElementAt(0).Click();
      public void ClickCreateJobButton() => ActionsHelper.Click(CreateJobButton);
      public void ClickDeleteJobButton() => ActionsHelper.Click(DeleteJobButton);
    }
  }


