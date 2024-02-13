using liveCount_e2e.Pages.Jobs;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;

namespace liveCount_e2e.Helper
{
  public class JobsHelper
  {
    public string JobName = "LCC " + id;
    private static Guid id = Guid.NewGuid();
    private CreateJobPopUpPage _createJobPopUpPage;
    private DeleteJobPopUpPage _deleteJobPopUpPage;
    private JobsPage _jobsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public JobsHelper(WebDriverManager webDriverManager, Spinners spinners, LeftHandNavigationPanelPage leftHandNavigationPanelPage)
    {
      _createJobPopUpPage = new CreateJobPopUpPage(webDriverManager);
      _deleteJobPopUpPage = new DeleteJobPopUpPage(webDriverManager);
      _jobsPage = new JobsPage(webDriverManager);
      _spinners = spinners;
      _waitHelper = new WaitHelper(webDriverManager);
      _webDriverManager = webDriverManager;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
    }

    public void ClickJobsLink()
    {
      _leftHandNavigationPanelPage.ClickJobsLink();
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
    }

    public void CreateJob(string unitOfMeasure)
    {
      _jobsPage.IsCreateJobButtonDisplayed();
      try
      {
        _jobsPage.ClickCreateJobButton();
      }
      catch (StaleElementReferenceException)
      {
        _jobsPage.ClickCreateJobButton();
      }
      _createJobPopUpPage.SendKeysJobName(JobName);
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _createJobPopUpPage.SelectMeasurementUnit(unitOfMeasure);
      _createJobPopUpPage.ClickCreateButton();
      _spinners.WaitForTinyBlueSpinnerToBeInvisible();
      _createJobPopUpPage.WaitforInvisibilityOfCreateJobButton();
    }

    public void DeleteAllJobs()
    {
      _waitHelper.PowerNap("medium");
      var firstJobDisplayed = _jobsPage.IsFirstJobDisplayed();

      if (firstJobDisplayed == true)
      {
        var count = _jobsPage.CountOfAllJobsDisplayed();
        var internalCount = count;
        for (var i = 0; i < count; i++)
        {
          _jobsPage.ClickFirstJobDisplayed();
          _waitHelper.PowerNap();
          _jobsPage.ClickDeleteJobButton();
          _deleteJobPopUpPage.ClickConfirmJobDelete();
          _jobsPage.WaitForCountOfJobsToBe(--internalCount);
        }
      }
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public string ReturnJobNameByIndex()
    {
      var JobCount = _jobsPage.CountOfAllJobsDisplayed();
      string ReturnJobName;

      for (var i = 0; i < JobCount; i++)
      {
        ReturnJobName = _jobsPage.ReturnTextJobName(i);
        if (ReturnJobName == JobName)
        {
          return ReturnJobName;
        }
      }
      return "No Matching Job Found";
    }
  }
}
