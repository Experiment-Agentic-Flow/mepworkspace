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
    private ModelsPage _modelsPage;
    private ModelsSetupHelper _modelsSetupHelper;
    private ToastMessage _toastMessages = JsonConvert.DeserializeObject<ToastMessage>(File.ReadAllText(@"TestData/Toast/ToastMessages.json"));
    private ToastsPage _toastsPage;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private ModelProperties _modelProperties = JsonConvert.DeserializeObject<ModelProperties>(File.ReadAllText(@"TestData/Models/ModelProperties.json"));
    private TakeoffQuantities _takeoffQuantities = JsonConvert.DeserializeObject<TakeoffQuantities>(File.ReadAllText(@"TestData\Models\TakeoffQuantities.json"));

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
      // Selects the model file from the Document Manager
      _waitHelper.PowerNap("medium");
      _modelsPage.SelectRootFolderAddModelDialog();
      _modelsPage.SelectAModelFileFromAddModelDialog(0);

      // Clicks the Continue button after selecting the model file
      _waitHelper.PowerNap("medium");
      _modelsPage.ClickAddModelContinueButton();

      // Deselect all the selected item types
      _modelsPage.SelectOrDeselectAllItemTypeCheckBoxes();

      // Selects the Stair and Window item types
      ItemType[] itemTypesToSelect = { ItemType.Stair, ItemType.Window };
      _modelsPage.SelectOrDeselectItemTypesByTheirValues(itemTypesToSelect);

      // Clicks the Continue button after selecting the item types
      _modelsPage.ClickAddModelContinueButton();

      // Selects the properties
      _modelsPage.SelectOrDeselectPropertiesByTheirValues(_modelProperties.modelProperties);
      _modelsPage.ClickAddModelContinueButton();
      _waitHelper.PowerNap("xlarge");

      //Map Quantities
      _modelsPage.SelectOrDeselectTakeoffQuantityByTheirValues(_takeoffQuantities.takeoffQuantities);

      string volume = _modelProperties.modelProperties[0]; // Assuming "Volume" is the first element in the JSON array

      _modelsPage.MapPropertiesToTakeoffQuantities(new string[] { volume });

      _modelsPage.ClickAddModelContinueButton();

      //Select the TOI Builder

      string material = _modelProperties.modelProperties[1];
      _modelsPage.SelectOrDeselectAPropertyStructureDropdownItemsByValue(new string[] { material });

      _modelsPage.ClickAddModelContinueButton();

      //  _modelsPage.ClickApplyFieldsButton();
      _toastsPage.WaitForVisibilityOfToastMessage();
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
  }
}
