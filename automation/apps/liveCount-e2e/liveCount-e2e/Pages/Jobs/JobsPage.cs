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
      private IReadOnlyCollection<IWebElement> AllJobsDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
      private IReadOnlyCollection<IWebElement> AllJobsCreatedDate => WebDriver.FindElements(By.CssSelector("[data-test-field=\"createdDate\"]"));
      private IWebElement JobsTable => WebDriver.FindElement(By.Id("estimateViewContainer"));
      private IWebElement CreateJobButton => WebDriver.FindElement(By.Id("createEstimate"));
      private IWebElement DeleteJobButton => WebDriver.FindElement(By.Id("deleteButton"));

    //Methods
      public bool IsJobsTableDisplayed() => JobsTable.Displayed;
      public int CountOfAllJobsDisplayed() => AllJobsDisplayed.Count;
      public bool IsFirstJobDisplayed() => AllJobsDisplayed.ElementAt(0).Displayed;
      public string ReturnTextCreatedDate() => AllJobsCreatedDate.ElementAt(0).Text;
      public void ClickFirstJobDisplayed() => AllJobsDisplayed.ElementAt(0).Click();
      public void ClickCreateJobButton() => ActionsHelper.Click(CreateJobButton);
      public void ClickDeleteJobButton() => ActionsHelper.Click(DeleteJobButton);

    }
  }


