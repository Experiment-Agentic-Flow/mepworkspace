using hcui_e2e.Pages.Estimates;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Helpers.Estimates
{
  public class EstimateHelper
  {
    private EstimatePopUpPage _estimatePopUpPage;
    private EstimatesPage _estimatesPage;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    public string ScenarioRegionIndustry;
    private Spinners _spinner;
    private CreateEstimateDataModel _createEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];
    private CreateEstimateDataModel _editEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[1];
    private CreateEstimateDataModel _createMechanicalMCAAEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[2];
    private CreateEstimateDataModel _createNECANormalEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[6];
    private CreateEstimateDataModel _createNECADifficultEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[7];
    private CreateEstimateDataModel _createNECAVeryDifficultEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[8];
    private CreateEstimateDataModel _createTemplateEstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[3];
    private CreateEstimateDataModel _createLabor1EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[0];
    private CreateEstimateDataModel _createLabor2EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[9];
    private CreateEstimateDataModel _createLabor3EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[10];
    private CreateEstimateDataModel _createMechanicalLabor1EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[11];
    private CreateEstimateDataModel _createMechanicalLabor2EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[12];
    private CreateEstimateDataModel _createMechanicalLabor3EstimateData = JsonConvert.DeserializeObject<List<CreateEstimateDataModel>>(File.ReadAllText(@"../../../TestData/EstimatesData.json"))[13];
    private AssertHelper.AssertHelper _assertHelper;
    private ProjectHelper _projectHelper;

    public EstimateHelper(EstimatePopUpPage estimatePopUpPage, EstimatesPage estimatesPage, ProjectHelper projectHelper, ScenarioContext scenarioContext, WaitHelper waitHelper, Spinners spinner, WebDriverManager webDriverManager, AssertHelper.AssertHelper assertHelper)
    {
      _estimatePopUpPage = estimatePopUpPage;
      _estimatesPage = estimatesPage;
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
      _webDriverManager = webDriverManager;
      _assertHelper = assertHelper;
      _projectHelper = projectHelper;
    }

    public string GetUrl() => _webDriverManager.WebDriver.Url;

    #region Cancel methods

    public void CancelCreateEstimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createEstimateData);
      _estimatePopUpPage.ClickCancelButton();
    }

    public void CancelEditEstimate()
    {
      CommonStepsToEditAnEstimate(ScenarioRegionIndustry, _editEstimateData);
      _estimatePopUpPage.ClickCancelButton();
    }

    public void CancelEstimateFromProjectPageNewProject()
    {
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _projectHelper.NavigateToProjects();
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createEstimateData);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCancelButton();
    }

    public void CancelEstimateFromProjectPageSelectExistingProject(string projectName)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createEstimateData);
      _estimatePopUpPage.SelectProject(projectName);
      _estimatePopUpPage.ClickCancelButton();
    }

    #endregion Cancel methods

    #region Create Methods

    public void CreateEstimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createEstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateMechanicalMCAAEstimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createMechanicalMCAAEstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateLabor1Estimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createLabor1EstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateLabor2Estimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createLabor2EstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateLabor3Estimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createLabor3EstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateNECANormalEstimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createNECANormalEstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateNECADifficultEstimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createNECADifficultEstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateNECAVeryDifficultEstimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createNECAVeryDifficultEstimateData);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateMechanicalLabor1Estimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createMechanicalLabor1EstimateData, true);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateMechanicalLabor2Estimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createMechanicalLabor2EstimateData, true);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
    public void CreateMechanicalLabor3Estimate()
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createMechanicalLabor3EstimateData, true);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateEstimateFromProjectPageNewProject()
    {
      _projectHelper.NavigateToProjects();
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createEstimateData);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateEstimateFromProjectPageSelectExistingProject(string projectName)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, _createEstimateData);
      _estimatePopUpPage.SelectProject(projectName);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    #endregion Create Methods

    #region Other Methods

    public void EditEstimate()
    {
      CommonStepsToEditAnEstimate(ScenarioRegionIndustry, _editEstimateData);
      _estimatePopUpPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _estimatesPage.WaitUntilPopUpInvisible();
    }

    public void OpenEstimate()
    {
      _estimatesPage.EnterValueInFilterEstimatesTextbox(_createEstimateData.Status);
      _estimatesPage.DoubleClickFirstEstimateDisplayed();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void NavigateToAllEstimates()
    {
      _estimatesPage.IsAllEstimatesMenuVisible();
      _waitHelper.PowerNap("large");
      _estimatesPage.ClickAllEstimatesLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _estimatesPage.IsEstimatesPageVisible();
    }

    public void NavigateToEstimates()
    {
      _estimatesPage.IsEstimatesMenuVisible();
      _estimatesPage.IsCreateEstimateButtonNotDisplayed();
      _estimatesPage.ClickEstimatesLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _estimatesPage.IsEstimatesPageVisible();
    }

    public void EditEstimateWithCreateNewProject()
    {
      CommonStepsToEditAnEstimate(ScenarioRegionIndustry, _editEstimateData);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _estimatesPage.WaitUntilPopUpInvisible();
    }

    public void CancelEditEstimateWithCreateNewProject()
    {
      CommonStepsToEditAnEstimate(ScenarioRegionIndustry, _editEstimateData);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _estimatesPage.WaitUntilPopUpInvisible();
    }

    #endregion Other Methods

    #region Private Methods

    private void CommonStepsToCreateAnEstimate
    (string regionIndustry, CreateEstimateDataModel createEstimateData, bool mechanical = false)
    {
      _waitHelper.PowerNap();
      _estimatePopUpPage.EnterEstimateName(createEstimateData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"));
      _estimatePopUpPage.EnterEstimateId(createEstimateData.EstimateId + "_" + DateTime.Now.ToString("yyyyMMddHH"));
      _estimatePopUpPage.SelectStatus(createEstimateData.Status);
      createEstimateData.BidDateTime = DateTime.Today.ToString("MM/dd/yyyy");
      _estimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(createEstimateData.BidDateTime);
      var industryMapping = new Dictionary<string, (string Industry, bool NeedsMeasurementUnits)>
{
    { "USElec", ("Electrical", true) },
    { "CAElec", ("Electrical", true) },
    { "USPro", ("Electrical", true) },
    { "SXUSElec", ("Electrical", true) },
    { "UKElec", ("Electrical", false) },
    { "SXUKElec", ("Electrical", false) },
    { "USMech", ("Mechanical", true) }
};
      if (industryMapping.TryGetValue(regionIndustry, out var industryInfo))
      {
        _estimatePopUpPage.SelectIndustry(industryInfo.Industry);
        _estimatePopUpPage.SelectLaborUnits(createEstimateData.LaborUnits);

        if (industryInfo.NeedsMeasurementUnits)
        {
          _estimatePopUpPage.SelectMeasurementUnits(createEstimateData.MeasurementUnits);
        }
      }
      if (mechanical == true)
      {
        _estimatePopUpPage.SelectIndustry("Mechanical");
        _estimatePopUpPage.SelectLaborUnits(createEstimateData.LaborUnits);
      }
    }

    private void CommonStepsToEditAnEstimate
    (string regionIndustry, CreateEstimateDataModel editEstimateData)
    {
      _waitHelper.PowerNap();
      _estimatePopUpPage.EnterEstimateName(editEstimateData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"));
      _estimatePopUpPage.EnterEstimateId(editEstimateData.EstimateId + "_" + DateTime.Now.ToString("yyyyMMddHHmm"));
      _estimatePopUpPage.SelectStatus(editEstimateData.Status);
      editEstimateData.BidDateTime = DateTime.Today.ToString("MM/dd/yyyy");
      _estimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(editEstimateData.BidDateTime);
    }

    public void CreateEstimateBasedOnExistingEstimate(CreateEstimateDataModel createEstimateBasedOnTemplateData, string templateEstimateName)
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateAnEstimate(ScenarioRegionIndustry, createEstimateBasedOnTemplateData);
      _estimatePopUpPage.SelectCreateFromEstimate(templateEstimateName);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void VerifyRowInAllEstimatesGrid(CreateEstimateDataModel estimateData, int rowIndex)
    {
      _estimatesPage.IsCreateEstimateButtonDisplayed();
      _assertHelper.AssertAllEstimatesGrid(estimateData, rowIndex);
    }

    public void VerifyRowInEstimateGrid(CreateEstimateDataModel estimateData)
    {
      NavigateToEstimates();
      _waitHelper.PowerNap("large");
      _estimatesPage.IsEstimatesPageVisible();
      _estimatesPage.IsCreateEstimateButtonDisplayed();
      _estimatesPage.WaitUntilEstimateNameVisible();
      _estimatesPage.WaitUntilEstimateIdVisible();
      _assertHelper.AssertEstimateGrid(estimateData, 0);
    }

    public void CreateTemplateEstimate(string randomEstimateName)
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateATemplateEstimate(ScenarioRegionIndustry, _createTemplateEstimateData, randomEstimateName);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateTemplateEstimateFromProjectsPage(string randomEstimateName)
    {
      _projectHelper.NavigateToProjects();
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateATemplateEstimate(ScenarioRegionIndustry, _createTemplateEstimateData, randomEstimateName);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void VerifyCreateEstimateRowInAllEstimatesPage(CreateEstimateDataModel estimateGridData, int rowIndex)
    {
      _estimatesPage.IsCreateEstimateButtonDisplayed();
      Assert.Equal(estimateGridData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForEstimateName(rowIndex));
      Assert.Equal(estimateGridData.EstimateName + "_" + DateTime.Now.ToString("yyyyMMddHH"), _estimatesPage.ReturnTextForProjectName(rowIndex));
      Assert.Equal(estimateGridData.Status, _estimatesPage.ReturnTextForEstimateStatus(rowIndex));
      Assert.Equal(DateTime.Today.ToString("MM/dd/yyyy"), _estimatesPage.ReturnTextForEstimateSubmitDateTime(rowIndex));
    }

    private void CommonStepsToCreateATemplateEstimate
    (string regionIndustry, CreateEstimateDataModel createEstimateData, string randomEstimateName)
    {
      _waitHelper.PowerNap();
      _estimatePopUpPage.EnterEstimateName(randomEstimateName);
      _estimatePopUpPage.EnterEstimateId(randomEstimateName);
      _estimatePopUpPage.SelectStatus(createEstimateData.Status);
      createEstimateData.BidDateTime = DateTime.Today.ToString("MM/dd/yyyy");
      _estimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(createEstimateData.BidDateTime);
      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _estimatePopUpPage.SelectLaborUnits(createEstimateData.LaborUnits);
        _estimatePopUpPage.SelectMeasurementUnits(createEstimateData.MeasurementUnits);
      }
    }

    #endregion Private Methods
  }
}
