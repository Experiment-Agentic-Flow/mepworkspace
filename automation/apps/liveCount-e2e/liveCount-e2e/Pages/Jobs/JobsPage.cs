using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using TechTalk.SpecFlow;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using MEP.automation.core.Values;

namespace liveCount_e2e.Pages.Jobs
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
      private IWebElement CreateJobButton => WebDriver.FindElement(By.Id("createEstimate"));
      private IWebElement DeleteJobButton => WebDriver.FindElement(By.Id("deleteButton"));
      private IWebElement NoItemsCard => WebDriver.FindElement(By.Id("noItemsCard"));

    //Methods
      public int CountOfAllJobsDisplayed() => ActionsHelper.ReturnCount(AllJobsDisplayed, By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
      public string ReturnTextJobName(int index) => ActionsHelper.ReturnText(AllJobsDisplayed.ElementAt(index), By.CssSelector("[data-test-field=\"name\"]"));
      public bool IsFirstJobDisplayed() => ActionsHelper.IsElementVisible(By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
      public void ClickFirstJobDisplayed() => ActionsHelper.Click(AllJobsDisplayed.ElementAt(0));
      public void DoubleClickFirstJobDisplayed() => ActionsHelper.DoubleClick(AllJobsDisplayed.ElementAt(0), By.CssSelector("[data-test-field=\"name\"]"));
      public string ReturnTextCreatedDate() => ActionsHelper.ReturnText(AllJobsCreatedDate.ElementAt(0), By.CssSelector("[data-test-field=\"createdDate\"]"));
      public bool IsCreateJobButtonDisplayed() => ActionsHelper.IsElementVisible(By.Id("createEstimate"), Times.MINUTE);
      public void ClickCreateJobButton() => ActionsHelper.Click(CreateJobButton);
      public void ClickDeleteJobButton() => ActionsHelper.Click(DeleteJobButton);
      public bool NoJobsCardDisplayed() => ActionsHelper.IsElementVisible(By.Id("noItemsCard"), Times.MINUTE);
    }
  }


