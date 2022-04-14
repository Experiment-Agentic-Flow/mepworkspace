using MEP.automation.core;
using liveCount_e2e.Pages;
using System.Threading;
using System;
using MEP.automation.core.Values;

namespace liveCount_e2e.Helper
{
  public class JobsHelper
  {
    private WebDriverManager _webDriverManager;
    public static Random random = new Random();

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
      var waitforJobCreation = Times.MINUTE;
      jobsPage.IsCreateJobButtonDisplayed();
      jobsPage.ClickCreateJobButton();
      createJobPopUpPage.SendKeysJobName();
      createJobPopUpPage.SelectMeasurementUnit(unitOfMeasure);
      createJobPopUpPage.ClickCreateButton();
      Thread.Sleep((int)waitforJobCreation);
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
          Thread.Sleep(200);
        }
      }
    }
  }
}
      

