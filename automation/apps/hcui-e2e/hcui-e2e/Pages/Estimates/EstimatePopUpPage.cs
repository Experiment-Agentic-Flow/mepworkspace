using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;

namespace hcui_e2e.Pages.Estimates
{
  public class EstimatePopUpPage : BasePageModel
  {
    public EstimatePopUpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Elements

    private By _byBidDateCombobox = By.CssSelector("#submitDate .dx-texteditor-input");
    private By _byCancelButton = By.Id("btnCancelNewEstimate");
    private By _byCreateButton = By.Id("btnCreateNewEstimate");
    private By _byCreateFromEstimateCombobox = By.CssSelector("div[class^='ng-option']");
    private By _byCreateFromEstimateDropdown = By.Id("copyEstimate");
    private By _byCreateFromEstimateInput = By.CssSelector("#copyEstimate .ng-input > input");
    private By _byEstimateId = By.Id("estimateId");
    private By _byEstimateName = By.Id("estimateName");
    private By _byEstimateNameClearButton = By.Id("estimateNameClearBtn");
    private By _byIndustryCombobox = By.CssSelector("div[class^='ng-option']");
    private By _byIndustryDropdown = By.Id("industry");
    private By _byLaborUnitsCombobox = By.CssSelector("div[class^='ng-option']");
    private By _byLaborUnitsDropdown = By.Id("laborUnits");
    private By _byProjectsOptions = By.CssSelector("div[class^='ng-option']");
    private By _byRadioButtons = By.CssSelector(".theme-radio-label");
    private By _bySelectCreateNewProjectOption = By.Id("btnCreateNewProjectOption");
    private By _bySelectProjectDropdown = By.Id("estimateProjects");
    private By _byStatusCombobox = By.CssSelector("div[class^='ng-option']");
    private By _byStatusDropdown = By.Id("estimateStatus");

    #endregion By Elements

    #region Methods

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);

    public void ClickCreateFromEstimateDropdown() => ActionsHelper.Click(_byCreateFromEstimateDropdown);

    public void ClickIndustryDropdown() => ActionsHelper.Click(_byIndustryDropdown);

    public void ClickLaborUnitsDropdown() => ActionsHelper.Click(_byLaborUnitsDropdown);

    public void ClickSaveButton() => ActionsHelper.Click(_byCreateButton);

    public void ClickSelectProjectDropdown() => ActionsHelper.Click(_bySelectProjectDropdown);

    public void ClickStatusDropdown() => ActionsHelper.Click(_byStatusDropdown);

    public void EnterDataInSubmitByDateTimeTextbox(string estimateDueDate) => ActionsHelper.SendKeys(_byBidDateCombobox, estimateDueDate);

    public void EnterEstimateId(string estimateId)
    {
      ActionsHelper.Clear(_byEstimateId);
      ActionsHelper.SendKeys(_byEstimateId, estimateId);
    }

    //CI CD issue : Estimate name is not being entered in the text box
    public void EnterEstimateName(string estimateName)
    {
      ActionsHelper.Click(_byEstimateName);
      ActionsHelper.Clear(_byEstimateName);

      ActionsHelper.SendKeys(_byEstimateName, estimateName + Keys.Tab);

      // After SendKeys, the focus might get lost, so we check if the clear button is present
      if (!IsEstimateNameClearButtonPresent())
      {
        ActionsHelper.PressEndKey();
        ActionsHelper.SendKeys(_byEstimateName, estimateName + Keys.Tab);
      }
    }

    public bool IsEstimateNameClearButtonPresent() => ActionsHelper.IsElementVisible(_byEstimateNameClearButton, Times.TWO_HUNDRED_MS);

    public void SelectCreateFromEstimate(string createFromEstimate)
    {
      ClickCreateFromEstimateDropdown();
      ActionsHelper.SendKeys(_byCreateFromEstimateInput, createFromEstimate);
      ActionsHelper.ClickOnEqualText(_byCreateFromEstimateCombobox, createFromEstimate);
    }

    public void SelectCreatNewProject()
    {
      ClickSelectProjectDropdown();
      ActionsHelper.Click(_bySelectCreateNewProjectOption);
    }

    public void SelectIndustry(string industry)
    {
      ClickIndustryDropdown();
      ActionsHelper.ClickOnEqualText(_byIndustryCombobox, industry);
    }

    public void SelectLaborUnits(string laborUnits)
    {
      ClickLaborUnitsDropdown();
      ActionsHelper.ClickOnEqualText(_byLaborUnitsCombobox, laborUnits);
    }

    public void SelectMeasurementUnits(string measurementUnits) => ActionsHelper.ClickOnEqualText(_byRadioButtons, measurementUnits);

    public void SelectProject(string projectname)
    {
      ClickSelectProjectDropdown();
      ActionsHelper.ClickOnEqualText(_byProjectsOptions, projectname);
    }

    public void SelectStatus(string status)
    {
      ClickStatusDropdown();
      ActionsHelper.ClickOnEqualText(_byStatusCombobox, status);
    }

    #endregion Methods
  }
}
