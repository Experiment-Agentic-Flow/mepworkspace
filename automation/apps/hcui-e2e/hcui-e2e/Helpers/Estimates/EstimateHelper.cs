using hcui_e2e.Pages.Estimates;
using MEP.automation.core;
using MEP.automation.project.Pages;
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
    private WebDriverManager _webDriverManager;
    private EstimatesPage _estimatesPage;
    private EstimatePopUpPage _estimatePopUpPage;
    private ScenarioContext _scenarioContext;
    public CreateEstimateDataModel Estimate;
    public string ScenarioRegionIndustry;

    public EstimateHelper(WebDriverManager webDriverManager, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _estimatesPage = new EstimatesPage(webDriverManager);
      _estimatePopUpPage = new EstimatePopUpPage(webDriverManager);
      _scenarioContext = scenarioContext;
      Estimate = JsonConvert.DeserializeObject<CreateEstimateDataModel>(File.ReadAllText(@"../../../TestData/estimateData.json"));
      ScenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }

    public void CreateEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButton();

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

      _estimatePopUpPage.ClickCreateButton();
    }

    public void CancelCreateEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButton();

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

      _estimatePopUpPage.ClickCancelButton();
    }

    public void EditEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string laborUnits, string measurementUnits)
    {
      _estimatePopUpPage.EnterEstimateName(estimateName);

      _estimatePopUpPage.EnterEstimateId(estimateId);

      _estimatePopUpPage.SelectStatus(status);

      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _estimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _estimatePopUpPage.SelectLaborUnits(laborUnits);
        _estimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }

      _estimatePopUpPage.ClickSaveButton();
      _estimatesPage.WaitForSmallBlueSpinnerToBeInvisible();
      _estimatesPage.WaitUntilPopUpInvisible();
    }

    public void CancelEditEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string laborUnits, string measurementUnits)
    {
      _estimatePopUpPage.EnterEstimateName(estimateName);

      _estimatePopUpPage.EnterEstimateId(estimateId);

      _estimatePopUpPage.SelectStatus(status);

      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _estimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _estimatePopUpPage.SelectLaborUnits(laborUnits);
        _estimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }

      _estimatePopUpPage.ClickCancelButton();
    }

    public void OpenEstimate(string estimateName)
    {
      _estimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
      _estimatesPage.DoubleClickFirstEstimateDisplayed();
    }

    public void CreateEstimateFromProjectPageNewProject(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();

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

      _estimatePopUpPage.SelectCreatNewProject();
      _estimatePopUpPage.ClickCreateButton();
    }

    public void CancelEstimateFromProjectPageNewProject(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();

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

      _estimatePopUpPage.SelectCreatNewProject();

      _estimatePopUpPage.ClickCancelButton();
    }

    public void CreateEstimateFromProjectPageSelectExistingProject(string projectName, string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();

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

      _estimatePopUpPage.SelectProject(projectName);
      _estimatePopUpPage.ClickCreateButton();
    }

    public void CancelEstimateFromProjectPageSelectExistingProject(string projectName, string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {

      _estimatesPage.ClickCreateEstimateButtonFromProjectPage();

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

      _estimatePopUpPage.SelectProject(projectName);

      _estimatePopUpPage.ClickCancelButton();
    }

    public void NavigateToEstimates()
    {
      _estimatesPage.IsEstimatesMenuVisible();
      _estimatesPage.ClickEstimatesLink();
      _estimatesPage.IsEstimatesPageVisible();
    }
  }
}
