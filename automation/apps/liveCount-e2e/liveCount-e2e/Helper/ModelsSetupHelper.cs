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
using liveCount_e2e.Pages.Models;
using liveCount_e2e.Pages.Toasts;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.core.Helpers;

namespace liveCount_e2e.Helper
{
  public class ModelsSetupHelper
  {
    #region Private Variables

    public string ProjectName = "DoNotDeleteThisProject";
    private static Guid id = Guid.NewGuid();
    private DocumentManagerHelper _documentManagerHelper;
    private DocumentManagerPage _documentManagerPage;
    private JobsHelper _jobsHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private ModelProperties _modelProperties = JsonConvert.DeserializeObject<ModelProperties>(File.ReadAllText(@"TestData/Models/ModelProperties.json"));
    private ModelsPage _modelsPage;
    private ProjectHelper _projectHelper;
    private ProjectsPage _projectsPage;
    private Spinners _spinner;
    private TakeoffQuantities _takeoffQuantities = JsonConvert.DeserializeObject<TakeoffQuantities>(File.ReadAllText(@"TestData/Models/TakeoffQuantities.json"));
    private ToastsPage _toastsPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    public ModelsSetupHelper(
        ProjectHelper projectHelper,
        LeftHandNavigationPanelPage leftHandNavigationPanelPage,
        DocumentManagerPage documentManagerPage,
        DocumentManagerHelper documentManagerHelper,
        JobsHelper jobsHelper,
        Spinners spinner,
        ProjectsPage projectsPage,
        WaitHelper waitHelper,
        ModelsPage modelsPage,
        ToastsPage toastsPage
    )
    {
      _projectHelper = projectHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _documentManagerPage = documentManagerPage;
      _documentManagerHelper = documentManagerHelper;
      _jobsHelper = jobsHelper;
      _spinner = spinner;
      _projectsPage = projectsPage;
      _waitHelper = waitHelper;
      _modelsPage = modelsPage;
      _toastsPage = toastsPage;
    }

    #region // Methods

    public void AddAModelToJob()
    {
      // Selects the model file from the Document Manager
      _waitHelper.PowerNap("medium");
      _modelsPage.SelectRootFolderAddModelDialog();
      _waitHelper.PowerNap("large");
      _modelsPage.SelectAModelFileFromAddModelDialog(1);

      // Clicks the Continue button after selecting the model file
      _waitHelper.PowerNap("medium");
      _modelsPage.ClickAddModelConfirmButtonInAddModelDialog();

      // The below commented lines are temporary and will be removed after product confirms the beta release feature adjustments

      // Deselect all the selected item types
      //_modelsPage.SelectOrDeselectAllItemTypeCheckBoxes();

      // Selects the Stair and Window item types
      //ItemType[] itemTypesToSelect = { ItemType.Stair, ItemType.Window };
      //_modelsPage.SelectOrDeselectItemTypesByTheirValues(itemTypesToSelect);

      // Clicks the Continue button after selecting the item types
      //_modelsPage.ClickAddModelContinueButton();

      // Selects the properties
      //_modelsPage.SelectOrDeselectPropertiesByTheirValues(_modelProperties.ModelProperties1);
      //_modelsPage.ClickAddModelContinueButton();
      //_waitHelper.PowerNap("xlarge");

      // Map Quantities
      //_modelsPage.SelectOrDeselectTakeoffQuantityByTheirValues(_takeoffQuantities.takeoffQuantities1);

      //string volume = _modelProperties.ModelProperties1[0]; // Assuming "Volume" is the first element in the JSON array

      //_modelsPage.MapPropertiesToTakeoffQuantities(new string[] { volume }, new int[] { 0 });

      //_modelsPage.ClickAddModelContinueButton();

      // Select the TOI Builder
      //string layer = "Layer1.Material";
      //layer = _modelProperties.ModelProperties1[1];
      //_modelsPage.SelectOrDeselectAPropertyStructureDropdownItemsByValue(new string[] { layer });

      //_modelsPage.ClickAddModelConfirmButton();

      //  _modelsPage.ClickApplyFieldsButton();
      _toastsPage.WaitForVisibilityOfToastMessage();
    }

    public void AddElementTestModelToJob()
    {
      // Selects the model file from the Document Manager
      _waitHelper.PowerNap("medium");
      _modelsPage.SelectRootFolderAddModelDialog();
      _modelsPage.SelectAModelFileFromAddModelDialog(0);

      // Clicks the Continue button after selecting the model file
      _waitHelper.PowerNap("medium");
      _modelsPage.ClickAddModelConfirmButtonInAddModelDialog();

      // Clicks the Continue button with out deselecting the item types
      _modelsPage.ClickAddModelContinueButton();

      // Selects the properties
      _modelsPage.SelectOrDeselectPropertiesByTheirValues(_modelProperties.ModelProperties2);
      _modelsPage.ClickAddModelContinueButton();
      _waitHelper.PowerNap("xlarge");

      // Map Quantities
      _modelsPage.SelectOrDeselectTakeoffQuantityByTheirValues(_takeoffQuantities.takeoffQuantities2);

      string netVolume = _modelProperties.ModelProperties2[0]; // Assuming "netVolume" is the first element in the JSON array

      string bottomSurfaceArea = _modelProperties.ModelProperties2[1]; // Assuming "bottomSurfaceArea" is the second element in the JSON array

      string length = _modelProperties.ModelProperties2[2]; // Assuming "length" is the third element in the JSON array

      _modelsPage.MapPropertiesToTakeoffQuantities(new string[] { netVolume, bottomSurfaceArea, length }, new int[] { 0, 1, 2 });

      _modelsPage.ClickAddModelContinueButton();

      // Select the TOI Builder
      string assemblyDescription = "Assembly Description";
      assemblyDescription = _modelProperties.ModelProperties2[3];
      _modelsPage.SelectOrDeselectAPropertyStructureDropdownItemsByValue(new string[] { assemblyDescription });

      _modelsPage.ClickAddModelConfirmButton();

      //  _modelsPage.ClickApplyFieldsButton();
      _toastsPage.WaitForVisibilityOfToastMessage();
    }

    public void ClickModelsLink()
    {
      _leftHandNavigationPanelPage.ClickModelsLink();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EnsureProjectAndCreateJob(string unitOfMeasure)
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

    public void SelectItemTypeSelectPropertiesInAddModel()
    {
      // Selects the model file from the Document Manager
      _waitHelper.PowerNap("medium");
      _modelsPage.SelectRootFolderAddModelDialog();
      _modelsPage.SelectAModelFileFromAddModelDialog(1);

      // Clicks the Continue button after selecting the model file
      _waitHelper.PowerNap("medium");
      _modelsPage.ClickAddModelConfirmButtonInAddModelDialog();

      // Clicks the Continue button after selecting the item types
      _modelsPage.ClickAddModelContinueButton();

      // Selects the properties
      _modelsPage.SelectOrDeselectPropertiesByTheirValues(_modelProperties.ModelProperties3);
      _modelsPage.ClearPropertiesSearchTextInput();
      _waitHelper.PowerNap("xlarge");
    }

    #endregion // Methods
  }
}
