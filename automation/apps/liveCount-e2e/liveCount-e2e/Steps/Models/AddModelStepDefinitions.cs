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
using vnui_e2e.TestData.AddTakeoffItemWithQuantitiesLinkedToAnnotations;
using MEP.automation.core.Pages;
using System.Collections.Generic;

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
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private Spinners _spinners;
    private string ActualValue;
    private string CalculatedValue;

    public AddModelFromDocumentManagerStepDefinitions(
      JobsPage jobsPage,
      ModelsPage modelsPage,
      ModelsSetupHelper modelsSetupHelper,
      ToastsPage toastsPage,
      WebDriverManager webDriverManager,
      WaitHelper waitHelper,
      TakeoffManagerTablePage takeoffManagerTablePage,
      Spinners spinner)
    {
      _jobsPage = jobsPage;
      _modelsPage = modelsPage;
      _modelsSetupHelper = modelsSetupHelper;
      _toastsPage = toastsPage;
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _spinners = spinner;
    }

    [Given(@"the estimator created a job within an existing project using (.*)")]
    [Given(@"Created a job within an existing project")]
    public void GivenCreatedAJobWithinAnExistingProject(string unitOfMeasure)
    {
      _modelsSetupHelper.EnsureProjectAndCreateJob(unitOfMeasure);
      _waitHelper.PowerNap("xlarge");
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

    [When(@"the estimator adds 3D model file from document manager to current job")]
    public void WhenSelectsAModelFileSelectsTheItemTypesPropertiesMapQuantitiesToiBuilderAndClicksTheContinueButtonInTheAddModelDialog()
    {
      _modelsSetupHelper.ClickModelsLink();
      _modelsPage.ClickAddModelButton();
      _waitHelper.PowerNap("xlarge");
      _modelsSetupHelper.AddAModelToJob();
    }

    [When(@"add Element test model file to a job and navigated to the added model")]
    public void AddElementtestModelFiletoaJobAndNavigatedToTheAddedModel()
    {
      _modelsSetupHelper.AddElementTestModelToJob();
      _modelsPage.ClickOnFirstModelThumbnail();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.DeleteAllUserViews();
    }

    [When(@"the estimator clicks the Add Model button on the Models page")]
    [Given(@"the estimator clicks the Add Model button on the Models page")]
    public void WhenTheEstimatorClicksTheAddModelButtonOnTheModelsPage()
    {
      // Navigate to Models page and click the Add Models button
      _modelsSetupHelper.ClickModelsLink();
      _modelsPage.ClickAddModelButton();
      _waitHelper.PowerNap("xlarge");
    }

    [Given(@"the estimator navigates to the newly added model")]
    public void GivenTheEstimatorNavigatesToTheNewlyAddedModel()
    {
      _modelsPage.ClickOnFirstModelThumbnail();
      _waitHelper.PowerNap("xlarge");
    }

    [When(@"the estimator switches to the custom view")]
    public void WhenTheEstimatorSwitchesToTheCustomView()
    {
      _takeoffManagerTablePage.ClickCustomView();
    }
    [When(@"selects a model file, chooses the Item Types, Properties, and clicks the back button")]
    public void WhenSelectsAModelFileChoosesTheItemTypesPropertiesAndClicksTheBackButton()
    {
      _modelsSetupHelper.SelectItemTypeSelectPropertiesInAddModel();
      _modelsPage.ClickBackButton();
    }
    [When(@"the estimator clicks the Next button")]
    public void WhenTheEstimatorClicksTheNextButton()
    {
      _modelsPage.ClickAddModelContinueButton();
    }

    [Then(@"the quantity should be displayed in meters \(m\) for length, square meters \(m²\) for area, and cubic meters \(m³\) for volume in the Quantity Takeoff grid")]
    public void ThenTheQuantityShouldBeDisplayedInMetersMForLengthSquareMetersMForAreaAndCubicMetersMForVolumeInTheQuantityTakeoffGrid()
    {
      var expectedHeaders = new List<string> { "Net Volume (m³)", "Bottom Surface Area (m²)", "Length (m)" };
      var actualHeaders = _takeoffManagerTablePage.RetrieveThePropertiesColumnHeader();
      Assert.Equal(expectedHeaders, actualHeaders);
    }

    [Then(@"the quantity should be displayed in cubic foot \(ft³\) for volume, square foot \(ft²\) for area, and foot \(ft\) for length in the Quantity Takeoff grid")]
    public void ThenTheQuantityShouldBeDisplayedInCubicFootFtForVolumeSquareFootFtForAreaAndFootFtForLengthInTheQuantityTakeoffGrid()
    {
      var expectedHeaders = new List<string> { "Net Volume (ft³)", "Bottom Surface Area (ft²)", "Length (ft)" };
      var actualHeaders = _takeoffManagerTablePage.RetrieveThePropertiesColumnHeader();
      Assert.Equal(expectedHeaders, actualHeaders);
    }

    [Then(@"the millimeter values are converted to meters in the grid")]
    public void ThenTheMillimeterValuesAreConvertedToMetersInTheGrid()
    {
      _takeoffManagerTablePage.ClickColumnHeaderToSort(1);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(1);
      ActualValue = _takeoffManagerTablePage.ReturnLiveCountPropertiesElementCellValue(4);
      CalculatedValue = (Convert.ToDecimal(ActualValue) / 1000).ToString();
      Assert.Equal(CalculatedValue, (_takeoffManagerTablePage.ReturnElementCellConvertedValue(20).TrimEnd('0').TrimEnd('.')));
    }

    [Then(@"the square meters values are not converted to any other unit")]
    public void ThenTheSquareMetersValuesAreNotConvertedToAnyOtherUnit()
    {
      _takeoffManagerTablePage.ClickColumnHeaderToSort(1);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(1);
      ActualValue = _takeoffManagerTablePage.ReturnLiveCountPropertiesElementCellValue(3);
      CalculatedValue = Math.Round(Convert.ToDecimal(ActualValue), 2).ToString();
      Assert.Equal(CalculatedValue, _takeoffManagerTablePage.ReturnElementCellConvertedValue(19));
    }

    [Then(@"the cubic meters values are not converted to any other unit")]
    public void ThenTheCubicMetersValuesAreNotConvertedToAnyOtherUnit()
    {
      _takeoffManagerTablePage.ClickColumnHeaderToSort(1);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(1);
      ActualValue = _takeoffManagerTablePage.ReturnLiveCountPropertiesElementCellValue(2);
      CalculatedValue = Math.Round(Convert.ToDecimal(ActualValue), 2).ToString();
      Assert.Equal(CalculatedValue, _takeoffManagerTablePage.ReturnElementCellConvertedValue(18));
    }

    [Then(@"the millimeter values are converted to Foot in the grid")]
    public void ThenTheMillimeterValuesAreConvertedToFootInTheGrid()
    {
      _takeoffManagerTablePage.ClickColumnHeaderToSort(1);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(1);
      ActualValue = _takeoffManagerTablePage.ReturnLiveCountPropertiesElementCellValue(4);
      CalculatedValue = Math.Round(Convert.ToDecimal(ActualValue) * 0.00328084m, 2).ToString("F2");
      Assert.Equal(CalculatedValue, (_takeoffManagerTablePage.ReturnElementCellConvertedValue(20).TrimEnd('0').TrimEnd('.')));
    }

    [Then(@"the Square meter values are converted to square Foot in the grid")]
    public void ThenTheSquareMeterValuesAreConvertedToSquareFootInTheGrid()
    {
      _takeoffManagerTablePage.ClickColumnHeaderToSort(1);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(1);
      ActualValue = _takeoffManagerTablePage.ReturnLiveCountPropertiesElementCellValue(3);
      CalculatedValue = Math.Round(Convert.ToDecimal(ActualValue) * 10.76391041671m, 2).ToString("F2");
      Assert.Equal(CalculatedValue, (_takeoffManagerTablePage.ReturnElementCellConvertedValue(19).TrimEnd('0').TrimEnd('.')));
    }

    [Then(@"the cubic meter values are converted to cubic Foot in the grid")]
    public void ThenTheCubicMeterValuesAreConvertedToCubicFootInTheGrid()
    {
      _takeoffManagerTablePage.ClickColumnHeaderToSort(1);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(1);
      ActualValue = _takeoffManagerTablePage.ReturnLiveCountPropertiesElementCellValue(2);
      CalculatedValue = Math.Round(Convert.ToDecimal(ActualValue) * 35.3147m, 2).ToString("F2");
      Assert.Equal(CalculatedValue, (_takeoffManagerTablePage.ReturnElementCellConvertedValue(18).TrimEnd('0').TrimEnd('.')));
    }

    [Then(@"the selected properties should persist")]
    public void ThenTheSelectedPropertiesShouldPersist()
    { 
      Assert.Equal(_modelsPage.GetSelectedValuesofSelectPropertiesCheckboxes(), _modelProperties.ModelProperties3);
    }

  }
}
