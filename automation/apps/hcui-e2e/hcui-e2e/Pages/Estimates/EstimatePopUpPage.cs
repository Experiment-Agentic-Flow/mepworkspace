using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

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
    private By _byContentLanguageDropdown = By.Id("estimateContentLanguage");
    private By _byContentLanguageOption = By.CssSelector("div[class^='ng-option']");
    private By _byCreateButton = By.Id("btnCreateNewEstimate");
    private By _byEstimateId = By.Id("estimateId");
    private By _byEstimateName = By.Id("estimateName");
    private By _byLaborUnitsCombobox = By.CssSelector("div[class ='ng-option-label']");
    //div[class^='ng-option'] -old
    private By _byLaborUnitsDropdown = By.Id("laborUnits");
    private By _byProjectsOptions = By.CssSelector("div[class^='ng-option']");
    private By _byRadioButtons = By.CssSelector(".theme-radio-label");
    private By _bySelectCreateNewProjectOption = By.Id("btnCreateNewProjectOption");
    private By _bySelectProjectDropdown = By.Id("estimateProjects");
    private By _byStatusCombobox = By.CssSelector("div[class^='ng-option']");
    private By _byStatusDropdown = By.Id("estimateStatus");

    #endregion

    #region Methods

    public void ClickCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickContentLanguageDropdown() => ActionsHelper.Click(_byContentLanguageDropdown);

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);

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

    public void EnterEstimateName(string estimateName)
    {
      ActionsHelper.Clear(_byEstimateName);
      ActionsHelper.SendKeys(_byEstimateName, estimateName);
    }

    public void SelectContentLanguage(string contentLanguage)
    {
      ClickContentLanguageDropdown();
      ActionsHelper.ClickOnEqualText(_byContentLanguageOption, contentLanguage);
    }

    public void SelectCreatNewProject()
    {
      ClickSelectProjectDropdown();
      ActionsHelper.Click(_bySelectCreateNewProjectOption);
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

    #endregion
  }
}
