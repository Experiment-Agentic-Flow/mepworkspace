using liveCount_e2e.Pages.Models;
using liveCount_e2e.Pages.Toasts;
using liveCount_e2e.TestData.Models;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.documentManager.Helper;
using MEP.automation.documentManager.Pages;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using System;
using System.IO;

namespace liveCount_e2e.Helper
{
  public class ModelsHelper
  {
    #region Private Variables
    public string ProjectName = "DoNotDeleteThisProject";
    private static Guid id = Guid.NewGuid();
    private JobsHelper _jobsHelper;
    private ModelsPage _modelsPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private ToastsPage _toastsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    public ModelsHelper(
        JobsHelper jobsHelper,
        ModelsPage modelsPage,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        ProjectHelper projectHelper,
        ProjectsPage projectsPage,
        WaitHelper waitHelper,
        Spinners spinner,
        ToastsPage toastsPage
    )
    {
      _jobsHelper = jobsHelper;
      _modelsPage = modelsPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _projectHelper = projectHelper;
      _projectsPage = projectsPage;
      _waitHelper = waitHelper;
      _spinner = spinner;
      _toastsPage = toastsPage;
    }
    public void CreateJobInExistingProject(string unitOfMeasure)
    {
      var count = _projectsPage.ReturnNumberOfProjects();
      if (count == 0)
      {
        throw new Exception("No projects found.");
      }
      else
      {
        _projectHelper.OpenProject(ProjectName);
        // Delete all Jobs
        _jobsHelper.DeleteAllJobsFromProject();
        // Create a job
        _jobsHelper.CreateJob(unitOfMeasure);
      }
    }
    public void ClickModelsLink()
    {
      _leftHandNavigationPanelPage.ClickModelsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
    public void AddAModelToJob()
    {
      _modelsPage.ClickAddModelButton();
     // _waitHelper.PowerNap("xlarge");
      // Selects the model file from the Document Manager
      _modelsPage.SelectRootFolderAddModelDialog();
      //_waitHelper.PowerNap("large");
      _modelsPage.SelectAModelFileFromAddModelDialog(1);
      // Clicks the Continue button after selecting the model file
      //_waitHelper.PowerNap("medium");
      _modelsPage.ClickAddModelConfirmButtonInAddModelDialog();
      _toastsPage.WaitForVisibilityOfToastMessage();
    }
  }
}
