using MEP.automation.core.Pages;
using MEP.automation.documentManager.Helper;
using MEP.automation.documentManager.Pages;
using MEP.automation.project.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using System;
using MEP.automation.project.Pages;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using liveCount_e2e.TestData.Models;
using Newtonsoft.Json;
using System.IO;

namespace liveCount_e2e.Helper
{
  public class ModelsSetupHelper
  {
    #region Private Variables

    public string ProjectName = "VicoNext";
    private static Guid id = Guid.NewGuid();
    private readonly bool _isMetric;
    private DocumentManagerHelper _documentManagerHelper;
    private DocumentManagerPage _documentManagerPage;
    private JobsHelper _jobsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private ProjectsPage _projectsPage;

    #endregion Private Variables

    public ModelsSetupHelper(
      ProjectHelper projectHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      DocumentManagerPage documentManagerPage,
      DocumentManagerHelper documentManagerHelper,
      JobsHelper jobsHelper,
      Spinners spinner,
      ProjectsPage projectsPage
      )
    {
      _projectHelper = projectHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _documentManagerPage = documentManagerPage;
      _documentManagerHelper = documentManagerHelper;
      _jobsHelper = jobsHelper;
      _spinner = spinner;
      _projectsPage = projectsPage;
    }

    #region // Methods

    public void ClickModelsLink()
    {
      _leftHandNavigationPanelPage.ClickModelsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EnsureProjectAndCreateJob()
    {
      var count = _projectsPage.ReturnNumberOfProjects();

      if (count == 0)
      {
        throw new Exception("No projects found.");
      }
      else
      {
        _projectHelper.OpenProject(ProjectName);

        //Delete all Jobs
        _jobsHelper.DeleteAllJobs();

        // Create a job
        var unitOfMeasure = "Imperial (feet, inches)";
        if (_isMetric)
        {
          unitOfMeasure = "Metric (centimeters, meters)";
        }
        _jobsHelper.CreateJob(unitOfMeasure);
      }
    }

    #endregion // Methods
  }
}
