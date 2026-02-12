using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.Jobs
{
  public class JobsPage : BasePageModel
  {
    public JobsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byAllJobsButton = By.Id("menuAllJobs");
    private By _byAllJobsCreatedDate = By.CssSelector("[data-test-field=\"createdDate\"]");
    private By _byAllJobsDisplayed = By.CssSelector("[data-test-field=\"name\"]");
    private By _byCreateJobButton = By.Id("createEstimate");
    private By _byDeleteJobButton = By.Id("deleteEstimate");
    private By _byNoItemsCard = By.CssSelector(".centeredMessage");
    private By _jobNameTextHeader = By.ClassName("center-side-navigation");
    private By _JobRows = By.CssSelector("[data-test-field=\"name\"]");

    #endregion By Locators

    #region Methods

    public int CountClickableJobRows() => ActionsHelper.ReturnCountOfClickableElements(_JobRows);

    public void ClickNthJob(int index) => ActionsHelper.Click(_JobRows, index);

    public void ClickAllJobsButton() => ActionsHelper.Click(_byAllJobsButton);

    public void ClickCreateJobButton() => ActionsHelper.Click(_byCreateJobButton);

    public void ClickDeleteJobButton() => ActionsHelper.Click(_byDeleteJobButton);

    public void ClickFirstJobDisplayed() => ActionsHelper.Click(_JobRows, index: 0);

    public int CountOfAllJobsDisplayed() => ActionsHelper.ReturnCount(_byAllJobsCreatedDate);

    public void DoubleClickFirstJobDisplayed() => ActionsHelper.DoubleClick(_JobRows, index: 0);

    public bool IsCreateJobButtonDisplayed() => ActionsHelper.IsElementVisible(_byCreateJobButton);

    public bool IsFirstJobDisplayed() => ActionsHelper.IsElementVisible(_JobRows, 2000);

    public bool NoJobsCardDisplayed() => ActionsHelper.IsElementVisible(_byNoItemsCard);

    public string ReturnJobNameTextHeader() => ActionsHelper.ReturnText(_jobNameTextHeader);

    public string ReturnTextCreatedDate() => ActionsHelper.ReturnText(_byAllJobsCreatedDate, index: 0);

    public string ReturnTextJobName(int index) => ActionsHelper.ReturnText(_byAllJobsDisplayed, index: index);

    public void WaitForCountOfJobsToBe(int jobCount) => WaitHelper.WaitUntilCountIs(_JobRows, jobCount, Times.FIVE_SECONDS);

    public void WaitIsFirstJobDisplayed() => WaitHelper.WaitUntilElementIsVisible(_JobRows);

    public void WaitForNthJobRowToBeInvisible(int index, int waitMs) => WaitHelper.WaitUntilElementAtIndexIsInvisible(_JobRows, index, waitMs);

    public void WaitUntilJobRowsVisible() => WaitHelper.WaitUntilElementIsVisible(_JobRows);

    #endregion Methods
  }
}
