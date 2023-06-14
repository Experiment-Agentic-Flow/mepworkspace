using hcui_e2e.Pages.Estimates;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helpers.Estimates
{
  public class EstimateHelper
  {
    private EstimatePopUpPage _estimatePopUpPage;
    private EstimatesPage _estimatesPage;
    private ScenarioContext _scenarioContext;
    private WaitHelper _waitHelper;

    public CreateEstimateDataModel Estimate;
    public string ScenarioRegionIndustry;
    private Spinners _spinner;

    public EstimateHelper(EstimatePopUpPage estimatePopUpPage, EstimatesPage estimatesPage, ScenarioContext scenarioContext, WaitHelper waitHelper, Spinners spinner)
    {
      _estimatePopUpPage = estimatePopUpPage;
      _estimatesPage = estimatesPage;
      _scenarioContext = scenarioContext;
      _waitHelper = waitHelper;

      Estimate = JsonConvert.DeserializeObject<CreateEstimateDataModel>(File.ReadAllText(@"../../../TestData/estimateData.json"));
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _spinner = spinner;
    }

    #region Cancel methods

    public void CancelCreateEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate,
      string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.ClickCancelButton();
    }

    public void CancelEditEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate,
      string contentLanguage, string laborUnits, string measurementUnits)
    {
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.ClickCancelButton();
    }

    public void CancelEstimateFromProjectPageNewProject(string regionIndustry, string estimateName, string estimateId, string status, string submitDate,
      string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCancelButton();
    }

    public void CancelEstimateFromProjectPageSelectExistingProject(string projectName, string regionIndustry, string estimateName, string estimateId,
      string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.SelectProject(projectName);
      _estimatePopUpPage.ClickCancelButton();
    }

    #endregion Cancel methods

    #region Create Methods

    public void CreateEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate,
      string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButton();
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateEstimateFromProjectPageNewProject(string regionIndustry, string estimateName, string estimateId, string status, string submitDate,
      string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CreateEstimateFromProjectPageSelectExistingProject(string projectName, string regionIndustry, string estimateName, string estimateId,
      string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.SelectProject(projectName);
      _estimatePopUpPage.ClickCreateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    #endregion Create Methods

    #region Other Methods

    public void EditEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate,
      string contentLanguage, string laborUnits, string measurementUnits)
    {
      CommonStepsToCreateOrEditAnEstimate(regionIndustry, estimateName, estimateId, status, submitDate, contentLanguage, laborUnits, measurementUnits);
      _estimatePopUpPage.ClickSaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _estimatesPage.WaitUntilPopUpInvisible();
    }

    public void OpenEstimate(string estimateName)
    {
      _estimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
      _estimatesPage.DoubleClickFirstEstimateDisplayed();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void NavigateToEstimates()
    {
      _estimatesPage.IsEstimatesMenuVisible();
      _waitHelper.PowerNap();
      _estimatesPage.ClickEstimatesLink();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _estimatesPage.IsEstimatesPageVisible();
    }

    #endregion Other Methods

    #region Private Methods

    private void CommonStepsToCreateOrEditAnEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage,
      string laborUnits, string measurementUnits)
    {
      _waitHelper.PowerNap();
      _estimatePopUpPage.EnterEstimateName(estimateName);
      _estimatePopUpPage.EnterEstimateId(estimateId);
      _estimatePopUpPage.SelectStatus(status);
      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _estimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        _estimatePopUpPage.SelectContentLanguage(contentLanguage);
      }

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _estimatePopUpPage.SelectLaborUnits(laborUnits);
        _estimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }
    }

    #endregion Private Methods
  }
}
