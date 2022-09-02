using MEP.automation.core;
using liveCount_e2e.Pages.Jobs;
using System.Threading;
using System;

namespace liveCount_e2e.Helper
{
  public class JobsHelper
  {
    private WebDriverManager _webDriverManager;
    static Guid id = Guid.NewGuid();
    public string JobName = "LCC " + id;

    public JobsHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateJob(string unitOfMeasure)
    {
      JobsPage jobsPage = new JobsPage(_webDriverManager);
      CreateJobPopUpPage createJobPopUpPage = new CreateJobPopUpPage(_webDriverManager);
      jobsPage.IsCreateJobButtonDisplayed();
      jobsPage.ClickCreateJobButton();
      createJobPopUpPage.SendKeysJobName(JobName);
      createJobPopUpPage.SelectMeasurementUnit(unitOfMeasure);
      createJobPopUpPage.ClickCreateButton();
      createJobPopUpPage.WaitforInvisibilityOfCreateJobButton();
    }

    public string ReturnJobNameByIndex()
    {
      JobsPage jobsPage = new JobsPage(_webDriverManager);

      var JobCount = jobsPage.CountOfAllJobsDisplayed();
      string ReturnJobName;

      for (var i = 0; i < JobCount; i++)
      {
        ReturnJobName = jobsPage.ReturnTextJobName(i);
        if (ReturnJobName == JobName)
        {
          return ReturnJobName;
        }
      }
      return "No Matching Job Found";
    }
    

    public void DeleteAllJobs()
    {
      JobsPage jobsPage = new JobsPage(_webDriverManager);
      DeleteJobPopUpPage deleteJobPopUpPage = new DeleteJobPopUpPage(_webDriverManager);

      var firstJobDisplayed = jobsPage.IsFirstJobDisplayed();

      if (firstJobDisplayed == true)
      {
        var count = jobsPage.CountOfAllJobsDisplayed();

        for (var i = 0; i < count; i++)
        {
          jobsPage.ClickFirstJobDisplayed();
          jobsPage.ClickDeleteJobButton();
          deleteJobPopUpPage.ClickConfirmJobDelete();
          //small sleep is required to allow job to be deleted from jobs list
          Thread.Sleep(300);
        }
      }
    }

  }
}
      

