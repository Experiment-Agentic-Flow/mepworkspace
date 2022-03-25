using hcui_e2e.Pages;
using hcui_e2e.Pages.Estimates;
using MEP.automation.core;
using System;

namespace MEP.automation.estimate.Helper.Estimates
{
  public class EstimateHelper
  {
    private WebDriverManager _webDriverManager;
    private EstimatesPage _estimatesPage;
    private CreateEstimatePopUpPage _createEstimatePopUpPage;
    private EditEstimatePopUpPage _editEstimatePopUpPage;

    public EstimateHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _estimatesPage = new EstimatesPage(webDriverManager);
      _createEstimatePopUpPage = new CreateEstimatePopUpPage(webDriverManager);
      _editEstimatePopUpPage = new EditEstimatePopUpPage(webDriverManager);
  }

    public string GetUrl()
    {
      return _webDriverManager.WebDriver.Url;
    }
    public void CreateEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButton();

      _createEstimatePopUpPage.EnterEstimateName(estimateName);

      _createEstimatePopUpPage.EnterEstimateId(estimateId);

      _createEstimatePopUpPage.SelectStatus(status);

      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _createEstimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        _createEstimatePopUpPage.SelectContentLanguage(contentLanguage);
      }

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _createEstimatePopUpPage.SelectLaborUnits(laborUnits);
        _createEstimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }
     
      _createEstimatePopUpPage.ClickCreateButton();
    }

    public void CancelCreateEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string contentLanguage, string laborUnits, string measurementUnits)
    {
      _estimatesPage.ClickCreateEstimateButton();

      _createEstimatePopUpPage.EnterEstimateName(estimateName);

      _createEstimatePopUpPage.EnterEstimateId(estimateId);

      _createEstimatePopUpPage.SelectStatus(status);

      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _createEstimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "CHMech" || regionIndustry == "CHElec")
      {
        _createEstimatePopUpPage.SelectContentLanguage(contentLanguage);
      }

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _createEstimatePopUpPage.SelectLaborUnits(laborUnits);
        _createEstimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }

      _createEstimatePopUpPage.ClickCancelButton();
    }

    public void EditEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string laborUnits, string measurementUnits)
    {
      _createEstimatePopUpPage.EnterEstimateName(estimateName);

      _createEstimatePopUpPage.EnterEstimateId(estimateId);

      _createEstimatePopUpPage.SelectStatus(status);

      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _createEstimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _createEstimatePopUpPage.SelectLaborUnits(laborUnits);
        _createEstimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }

      _editEstimatePopUpPage.ClickSaveButton();
    }

    public void CancelEditEstimate(string regionIndustry, string estimateName, string estimateId, string status, string submitDate, string laborUnits, string measurementUnits)
    {
      _createEstimatePopUpPage.EnterEstimateName(estimateName);

      _createEstimatePopUpPage.EnterEstimateId(estimateId);

      _createEstimatePopUpPage.SelectStatus(status);

      submitDate = DateTime.Today.ToString("MM/dd/yyyy");
      _createEstimatePopUpPage.EnterDataInSubmitByDateTimeTextbox(submitDate);

      if (regionIndustry == "USMech" || regionIndustry == "USElec" || regionIndustry == "CAMech" || regionIndustry == "CAElec")
      {
        _createEstimatePopUpPage.SelectLaborUnits(laborUnits);
        _createEstimatePopUpPage.SelectMeasurementUnits(measurementUnits);
      }

      _editEstimatePopUpPage.ClickCancelButton();
    }

    public void OpenEstimate(string estimateName)
    {
      _estimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
      _estimatesPage.DoubleClickFirstEstimateDisplayed();
    }
  }
}
