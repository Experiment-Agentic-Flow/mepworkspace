using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Jobs;
using MEP.automation.core.Helpers;
using MEP.automation.core;
using MEP.automation.drawingUpload.Pages;
using MEP.automation.quantityTakeoff.TestData.Toast;
using Newtonsoft.Json;
using System;
using TechTalk.SpecFlow;
using Xunit;
using liveCount_e2e.TestData.Models;
using System.IO;
using liveCount_e2e.Pages.Models;
using MEP.automation.documentManager.Pages;
using MEP.automation.quantityTakeoff.Pages;
using liveCount_e2e.Pages.Toasts;
using MEP.automation.quantityTakeoff.Configs;

namespace liveCount_e2e.Steps.Models
{
  [Binding]
  public class AddModelFromDocumentManagerStepDefinitions
  {
    private JobsPage _jobsPage;
    private ModelFiles _modelFiles = JsonConvert.DeserializeObject<ModelFiles>(File.ReadAllText(@"TestData/Models/ModelFiles.json"));
    private ModelProperties _modelProperties = JsonConvert.DeserializeObject<ModelProperties>(File.ReadAllText(@"TestData/Models/ModelProperties.json"));
    private ModelsPage _modelsPage;
    private ModelsSetupHelper _modelsSetupHelper;
    private TakeoffQuantities _takeoffQuantities = JsonConvert.DeserializeObject<TakeoffQuantities>(File.ReadAllText(@"TestData/Models/TakeoffQuantities.json"));
    private ToastMessage _toastMessages = JsonConvert.DeserializeObject<ToastMessage>(File.ReadAllText(@"TestData/Toast/ToastMessages.json"));
    private ToastsPage _toastsPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public AddModelFromDocumentManagerStepDefinitions(
      JobsPage jobsPage,
      ModelsPage modelsPage,
      ModelsSetupHelper modelsSetupHelper,
      ToastsPage toastsPage,
      WebDriverManager webDriverManager,
      WaitHelper waitHelper)
    {
      _jobsPage = jobsPage;
      _modelsPage = modelsPage;
      _modelsSetupHelper = modelsSetupHelper;
      _toastsPage = toastsPage;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
    }

    [Given(@"Created a job within an existing project")]
    public void GivenCreatedAJobWithinAnExistingProject()
    {
      _modelsSetupHelper.EnsureProjectAndCreateJob();
    }

    [Then(@"the model is added to the Job")]
    public void ThenTheModelIsAddedToTheJob()
    {
      Assert.Equal(_modelFiles.RevitBasicSampleProject + "." + ModelFileExtension.ifc, _modelsPage.ReturnModelName(0));
    }

    [Then(@"the toast message is displayed")]
    public void ThenTheToastMessageIsDisplayed()
    {
      Assert.Equal(_toastMessages.TakeoffCompleted, _toastsPage.ReturnToastMessage());
    }

    [When(@"selects a model file, chooses the Item Types, Properties, Map Quantities, TOI Builder and clicks the Continue button in the Add Model dialog")]
    public void WhenSelectsAModelFileSelectsTheItemTypesPropertiesMapQuantitiesToiBuilderAndClicksTheContinueButtonInTheAddModelDialog()
    {
      _modelsSetupHelper.AddAModelToJob();
    }

    [When(@"the estimator opens the recently created Job, and clicks the Add Model button in the Models page")]
    [Given(@"the estimator opens the recently created Job, and clicks the Add Model button in the Models page")]
    public void WhenTheEstimatorOpensTheRecentlyCreatedJobAndClicksTheAddModelButtonInTheModelsPage()
    {
      // Open the first job
      _jobsPage.DoubleClickFirstJobDisplayed();

      // Navigate to Models page and click the Add Models button
      _modelsSetupHelper.ClickModelsLink();
      _modelsPage.ClickAddModelButton();
    }

    [Given(@"the estimator navigates to the newly added model")]
    public void GivenTheEstimatorNavigatesToTheNewlyAddedModel()
    {
      _modelsPage.ClickOnFirstModelThumbnail();
      _waitHelper.PowerNap("xlarge");
    }
  }
}
