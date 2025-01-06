using liveCount_e2e.Pages.Jobs;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.IO;

namespace liveCount_e2e.Helper
{
  public class JobsHelper
  {
    public string JobName = "LCC " + id;
    private static Guid id = Guid.NewGuid();
    private CreateJobPopUpPage _createJobPopUpPage;
    private DeleteJobPopUpPage _deleteJobPopUpPage;
    private DrawingsHelper _drawingsHelper;
    private JobsPage _jobsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];

    public JobsHelper(WebDriverManager webDriverManager, Spinners spinners, LeftHandNavigationPanelPage leftHandNavigationPanelPage, DrawingsHelper drawingsHelper)
    {
      _createJobPopUpPage = new CreateJobPopUpPage(webDriverManager);
      _deleteJobPopUpPage = new DeleteJobPopUpPage(webDriverManager);
      _drawingsHelper = new DrawingsHelper(webDriverManager);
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

    public void CreateIsometricJob()
    {
      _drawingsHelper.UploadAnyDrawing(drawings.singlePageDrawing, FileExtension.Png);
      _drawingsHelper.WaitForDrawingToBeUploaded(drawings.singlePageDrawing);
      _drawingsHelper.ClickScaleDropdownSelectScale(0, "Not To Scale / Isometric");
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
      _jobsPage.ClickAllJobsButton();
      _spinners.WaitForBigBlueSpinnerToBeVisible();
      _spinners.WaitForBigBlueSpinnerToBeInvisible();
      var firstJobDisplayed = _jobsPage.IsFirstJobDisplayed();

      if (firstJobDisplayed == true)
      {
        //var count = _jobsPage.CountOfAllJobsDisplayed(); --- To be re-enabled when the all jobs page has been cleared of all jobs
        //var internalCount = count;
        for (var i = 0; i < 500; i++) // change 500 to count when the all jobs page has been cleared of all jobs
        {
          _jobsPage.ClickFirstJobDisplayed();
          _waitHelper.PowerNap();
          _jobsPage.ClickDeleteJobButton();
          _waitHelper.PowerNap("large");
          _deleteJobPopUpPage.ClickConfirmJobDelete();
          //_waitHelper.PowerNap("large"); --- To be removed when all jobs page is cleared of all jobs, these were added to allow mass deletion without failures
          //_waitHelper.PowerNap("large"); --- To be removed when all jobs page is cleared of all jobs, these were added to allow mass deletion without failures
          //_jobsPage.WaitForCountOfJobsToBe(--internalCount); --- To be re-enabled when the all jobs page has been cleared of all jobs
        }
      }
    }

    public void DeleteAllJobsFromProject()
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
