using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Pages;
using MEP.automation.documentManager.Helper;
using MEP.automation.documentManager.Pages;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.project.Helper;
using System;

namespace liveCount_e2e.Helper
{
  public class ModelsSetupHelper
  {
    #region Private Variables

    public string ProjectName = "VicoNext " + id;
    private static Guid id = Guid.NewGuid();
    private readonly bool _isMetric;
    private DocumentManagerHelper _documentManagerHelper;
    private DocumentManagerPage _documentManagerPage;
    private JobsHelper _jobsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;

    #endregion Private Variables

    public ModelsSetupHelper(
      ProjectHelper projectHelper,
      LeftHandNavigationPanelPage leftHandNavigationPanelPage,
      DocumentManagerPage documentManagerPage,
      DocumentManagerHelper documentManagerHelper,
      JobsHelper jobsHelper,
      Spinners spinner)
    {
      _projectHelper = projectHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _documentManagerPage = documentManagerPage;
      _documentManagerHelper = documentManagerHelper;
      _jobsHelper = jobsHelper;
      _spinner = spinner;
    }

    #region // Methods

    public void ClickModelsLink()
    {
      _leftHandNavigationPanelPage.ClickModelsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CreateJobWithinAProjectAndUploadAModelToTheDocumentManager(string modelName)
    {
      // Create a project
      _projectHelper.CreateProject(ProjectName);
      _projectHelper.OpenProject(ProjectName);

      // Create a job
      var unitOfMeasure = "Imperial (feet, inches)";
      if (_isMetric)
      {
        unitOfMeasure = "Metric (centimeters, meters)";
      }
      _jobsHelper.CreateJob(unitOfMeasure);

      // Upload a model
      _leftHandNavigationPanelPage.ClickDocumentManagerLink();
      _documentManagerHelper.UploadAModelFileToTheDocumentManager(modelName, ModelFileExtension.ifc);
    }

    #endregion // Methods
  }
}
