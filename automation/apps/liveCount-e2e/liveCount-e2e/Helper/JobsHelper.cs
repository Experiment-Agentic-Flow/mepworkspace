using MEP.automation.core;
using MEP.automation.core.Helper;
using liveCount_e2e.Pages;
using TechTalk.SpecFlow;
using System.Linq;
using System;

namespace liveCount_e2e.Helper
{
  public class JobsHelper
  {
    private WebDriverManager _webDriverManager;
    public  static Random random = new Random();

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
 
      jobsPage.ClickCreateJobButton();
      createJobPopUpPage.IsCreateProjectPopUpDisplayed();
      createJobPopUpPage.SendKeysJobName();
      createJobPopUpPage.SelectMeasurementUnit(unitOfMeasure);
      createJobPopUpPage.ClickCreateButton();
    }

    public void DeleteAllJobs()
    {
      JobsPage jobsPage = new JobsPage(_webDriverManager);
      DeleteJobPopUpPage deleteJobPopUpPage = new DeleteJobPopUpPage(_webDriverManager);
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);

      waitHelper.WaitUntilUrlContains("jobs", 300);

      var count = jobsPage.CountOfAllEstimatesDisplayed();

      if (count != 0)
      {
        for (var i = 0; i < count; i++)
        {
          jobsPage.ClickFirstEstimateDisplayed();
          jobsPage.ClickDeleteJobButton();
          deleteJobPopUpPage.ClickConfirmJobDelete();
        }
      }
    }

  }
}
