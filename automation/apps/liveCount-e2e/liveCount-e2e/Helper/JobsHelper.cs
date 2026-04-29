using liveCount_e2e.Pages.Jobs;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.IO;
using System.Threading;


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
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private Spinners _spinners;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private DrawingData drawings = JsonConvert.DeserializeObject<List<DrawingData>>(File.ReadAllText(@"TestData/DrawingData/DrawingData.json"))[0];
    

    public JobsHelper(WebDriverManager webDriverManager, ProjectHelper projectHelper, ProjectsPage projectsPage, Spinners spinners, LeftHandNavigationPanelPage leftHandNavigationPanelPage, DrawingsHelper drawingsHelper)
    {
      _createJobPopUpPage = new CreateJobPopUpPage(webDriverManager);
      _deleteJobPopUpPage = new DeleteJobPopUpPage(webDriverManager);
      _drawingsHelper = new DrawingsHelper(webDriverManager);
      _jobsPage = new JobsPage(webDriverManager);
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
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

      if (_jobsPage.IsFirstJobDisplayed())
      {
        DeleteAllJobs();
      }

      _projectHelper.NavigateToProjects();

      if (_projectsPage.IsFirstProjectDisplayed())
      { 
      _projectHelper.DeleteAllProjects();
      }

      _jobsPage.ClickAllJobsButton();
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

      _jobsPage.WaitUntilJobRowsVisible();
      var count = _jobsPage.CountClickableJobRows();

      var waitForRowToBeInvisible = true;

      for (var i = count - 1; i >= 0; i--)
      {
        _jobsPage.ClickNthJob(i);
        _jobsPage.ClickDeleteJobButton();
        _deleteJobPopUpPage.ClickConfirmJobDelete();
        if (waitForRowToBeInvisible)
        {
          try
          {
            _jobsPage.WaitForNthJobRowToBeInvisible(i, 5_000);
          }
          catch
          {
            waitForRowToBeInvisible = false;
          }
        }
        else
        {
          Thread.Sleep(1_000);
        }
      }
    }

    public void DeleteAllJobsFromProject()
    {
      var firstJobDisplayed = _jobsPage.IsFirstJobDisplayed();
      if (firstJobDisplayed == true)
      {
        var count = _jobsPage.CountOfAllJobsDisplayed();
        var internalCount = count;
        for (var i = 0; i < count; i++)
        {
          _jobsPage.ClickFirstJobDisplayed();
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
