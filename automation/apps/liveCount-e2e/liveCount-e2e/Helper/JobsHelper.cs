using MEP.automation.core;
using liveCount_e2e.Pages.Jobs;
using System;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using MEP.automation.core.Pages;

namespace liveCount_e2e.Helper
{
  public class JobsHelper
  {
    private CreateJobPopUpPage _createJobPopUpPage;
    private DeleteJobPopUpPage _deleteJobPopUpPage;
    private JobsPage _jobsPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    static Guid id = Guid.NewGuid();
    public string JobName = "LCC " + id;

    public JobsHelper(WebDriverManager webDriverManager, Spinners spinners)
    {
      _createJobPopUpPage = new CreateJobPopUpPage(webDriverManager);
      _deleteJobPopUpPage = new DeleteJobPopUpPage(webDriverManager);
      _jobsPage = new JobsPage(webDriverManager);
      _spinners = spinners;
      _waitHelper = new WaitHelper(webDriverManager);
      _webDriverManager = webDriverManager;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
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
          _jobsPage.WaitForCountOfJobsToBe(internalCount--);
        }
      }
    }

  }
}
      

