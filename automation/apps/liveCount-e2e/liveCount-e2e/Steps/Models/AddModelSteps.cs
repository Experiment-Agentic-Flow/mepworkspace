using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using liveCount_e2e.TestData.Models;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.documentManager.Pages;
using MEP.automation.project.Helper;
using MEP.automation.quantityTakeoff.Pages;
using Newtonsoft.Json;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Models
{
  [Binding]
  public class AddModelSteps
  {
    private ModelsPage _modelsPage;
    private ModelsHelper _modelsHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;
    private ProjectHelper _projectHelper;
    private Spinners _spinners;
    private ModelFiles _modelFiles = JsonConvert.DeserializeObject<ModelFiles>(File.ReadAllText(@"TestData/Models/ModelFiles.json"));
    private TakeoffManagerGrid _takeoffManagerGrid = JsonConvert.DeserializeObject<TakeoffManagerGrid>(File.ReadAllText(@"TestData/Models/TakeoffManagerGrid.json"));
    public AddModelSteps(
      ModelsPage modelsPage,
      ModelsHelper modelsHelper,
      TakeoffManagerTablePage takeoffManagerTablePage,
      WaitHelper waitHelper,
      ProjectHelper projectHelper,
      Spinners spinner)
    {
      _modelsPage = modelsPage;
      _modelsHelper = modelsHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _waitHelper = waitHelper;
      _projectHelper = projectHelper;
      _spinners = spinner;
    }

    [Given(@"the estimator created a job within an existing project using (.*)")]
    public void GivenCreatedAJobWithinAnExistingProject(string unitOfMeasure)
    {
      _projectHelper.NavigateToProjects();
      _modelsHelper.CreateJobInExistingProject(unitOfMeasure);
      //_waitHelper.PowerNap("xlarge");
    }

    [When(@"the estimator adds 3D model to the current job")]
    [Given(@"the estimator adds 3D model to the current job")]
    public void WhenSelectsAModelFileSelectsTheItemTypesPropertiesMapQuantitiesToiBuilderAndClicksTheContinueButtonInTheAddModelDialog()
    {
      _modelsHelper.ClickModelsLink();
      _modelsHelper.AddAModelToJob();
    }

    [Then(@"the model is added to the job and displayed in model overview grid")]
    public void ThenTheModelIsAddedToTheJob()
    {
      Assert.Equal(_modelFiles.RevitBasicSampleProject + "." + ModelFileExtension.ifc, _modelsPage.ReturnModelName(0));
    }

    [Given(@"the estimator navigates to quantity takeoff page")]
    [When(@"the estimator navigates to quantity takeoff page")]
    public void GivenTheEstimatorNavigatesToQuantityTakeoffPage()
    {
      _modelsPage.ClickOnFirstModelThumbnail();
      //_waitHelper.PowerNap("xlarge");
      //_actionsHelper.RefreshPage();
      //_waitHelper.PowerNap("xlarge");
    }

    [Then(@"takeoff item is generated from model and displayed in takeoff manager grid")]
    public void ThenTakeoffItemIsGeneratedFromModelAndDisplayedInTakeoffManagerGrid()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.ClickTakeoffItemDescriptionCellByIndex(0);
      string itemDescription = _takeoffManagerTablePage.ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode();
      Assert.Equal(_takeoffManagerGrid.ItemDescription, itemDescription);
    }
  }
}
