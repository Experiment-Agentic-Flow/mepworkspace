using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace liveCount_e2e.Pages.Jobs
{
  public class JobsPage : BasePageModel
    {
      public JobsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
      {
      }
      //Elements
      private By _byAllJobsCreatedDate = By.CssSelector("[data-test-field=\"createdDate\"]");
      private By _byAllJobsDisplayed = By.CssSelector("[data-test-field=\"name\"]");
      private By _byCreateJobButton = By.Id("createEstimate");
      private By _byDeleteJobButton = By.Id("deleteEstimate");
      private By _byNoItemsCard = By.Id("noItemsCard");

      // IWebElement elements
      private IWebElement CreateJobButton => WebDriver.FindElement(_byCreateJobButton);
      private IWebElement DeleteJobButton => WebDriver.FindElement(_byDeleteJobButton);
      private IWebElement NoItemsCard => WebDriver.FindElement(_byNoItemsCard);

      // IReadOnlyCollection<IWebElement> elements
      public IReadOnlyCollection<IWebElement> AllJobsCreatedDate => WebDriver.FindElements(_byAllJobsCreatedDate);
      public IReadOnlyCollection<IWebElement> AllJobsDisplayed => WebDriver.FindElements(_byAllJobsDisplayed);

    //Methods
      public void ClickCreateJobButton() => ActionsHelper.Click(_byCreateJobButton);
      public void ClickDeleteJobButton() => ActionsHelper.Click(DeleteJobButton);
      public void ClickFirstJobDisplayed() => ActionsHelper.Click(AllJobsDisplayed.ElementAt(0));
      public int CountOfAllJobsDisplayed() => ActionsHelper.ReturnCount(AllJobsDisplayed, _byAllJobsCreatedDate);
      public void DoubleClickFirstJobDisplayed() => ActionsHelper.DoubleClick(AllJobsDisplayed.ElementAt(0), _byAllJobsDisplayed);
      public bool IsCreateJobButtonDisplayed() => ActionsHelper.IsElementVisible(_byCreateJobButton);
      public bool IsFirstJobDisplayed() => ActionsHelper.IsElementVisible(_byAllJobsDisplayed, 1000);
      public bool NoJobsCardDisplayed() => ActionsHelper.IsElementVisible(_byNoItemsCard);
      public string ReturnTextCreatedDate() => ActionsHelper.ReturnText(AllJobsCreatedDate.ElementAt(0), _byAllJobsCreatedDate);
      public string ReturnTextJobName(int index) => ActionsHelper.ReturnText(AllJobsDisplayed.ElementAt(index), _byAllJobsDisplayed);
      public void WaitForCountOfJobsToBe(int jobCount) => WaitHelper.WaitUntilCountIs(_byAllJobsDisplayed, jobCount);
    }
  }


