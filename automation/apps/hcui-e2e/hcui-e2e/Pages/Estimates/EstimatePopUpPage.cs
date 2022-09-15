using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Estimates
{
  public class CreateEstimateDataModel
  {
    public string BidDateTime { get; set; }
    public Dictionary<string, string> Status { get; set; }
    public Dictionary<string, string> ContentLanguage { get; set; }
    public Dictionary<string, string> LaborUnits { get; set; }
    public Dictionary<string, string> MeasurementUnits { get; set; }
    public Dictionary<string, string> ProjectsOptions { get; set; }
  }

  public class EstimatePopUpPage : BasePageModel
  {
    public EstimatePopUpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byEstimateName = By.Id("estimateName");
    private By _byEstimatePopupContent = By.Id("estimatePopupContent"); 

    //Elements
    private IWebElement _estimateName => WebDriver.FindElement(By.Id("estimateName"));
    private IWebElement _estimateId => WebDriver.FindElement(By.Id("estimateId"));
    private IWebElement _bidDateCombobox => WebDriver.FindElement(By.CssSelector(".dx-datebox")).FindElement(By.CssSelector(".dx-texteditor-input-container")).FindElement(By.TagName("input"));
    private IWebElement _statusDropdown => WebDriver.FindElement(By.Id("estimateStatus"));
    private IWebElement _laborUnitsDropdown => WebDriver.FindElement(By.Id("laborUnits"));
    private IWebElement _contentLanguageDropdown => WebDriver.FindElement(By.Id("estimateContentLanguage"));
    private IReadOnlyCollection<IWebElement> _contentLanguageOption => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));
    private IReadOnlyCollection<IWebElement> _laborUnitsCombobox => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));
    private IReadOnlyCollection<IWebElement> _radioButtons => WebDriver.FindElements(By.CssSelector(".theme-radio-label"));
    private IReadOnlyCollection<IWebElement> _statusCombobox => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));
    private IWebElement _createButton => WebDriver.FindElement(By.Id("btnCreateNewEstimate"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("btnCancelNewEstimate"));
    private IWebElement _createEstimatePopUpTitle => WebDriver.FindElement(By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
    private IWebElement _selectProjectDropdown => WebDriver.FindElement(By.Id("estimateProjects"));
    public IWebElement _selectCreateNewProjectOption => WebDriver.FindElement(By.Id("btnCreateNewProjectOption"));
    private IReadOnlyCollection<IWebElement> _projectsOptions => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));
    private IWebElement _estimatePopupContent => WebDriver.FindElement(By.Id("estimatePopupContent"));

    //Methods
    public bool IsCreateEstimatePopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_createEstimatePopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return ActionsHelper.IsElementDisplayed(_createEstimatePopUpTitle, Times.MINUTE);
    }
    public string GetCreateEstimatePopUpTitle()
    {
      return ActionsHelper.ReturnText(_createEstimatePopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"), Times.MINUTE);
    }
    public void EnterEstimateName(string estimateName)
    {
      WaitHelper.WaitUntilElementExists(_byEstimatePopupContent);
      WaitHelper.WaitUntilElementExists(_byEstimateName);
      WaitHelper.WaitUntilElementToBeClickable(_estimateName);
      ActionsHelper.SendKeys(_estimateName, estimateName);
    }
    public void EnterEstimateId(string estimateId)
    {
      ActionsHelper.SendKeys(_estimateId, estimateId);
    }
    public void EnterDataInSubmitByDateTimeTextbox(string estimateDueDate)
    {
      ActionsHelper.SendKeys(_bidDateCombobox, estimateDueDate);
    }
    public void ClickStatusDropdown()
    {
      ActionsHelper.Click(_statusDropdown);
    }
    public void ClickContentLanguageDropdown()
    {
      ActionsHelper.Click(_contentLanguageDropdown);
    }
    public void ClickLaborUnitsDropdown()
    {
      ActionsHelper.Click(_laborUnitsDropdown);
    }
    public void ClickSelectProjectDropdown()
    {
      ActionsHelper.Click(_selectProjectDropdown);
    }
    public void ClickCreateButton()
    {
      ActionsHelper.Click(_createButton);
    }
    public void ClickSaveButton()
    {
      ActionsHelper.Click(_createButton);
    }
    public void ClickCancelButton()
    {
      ActionsHelper.Click(_cancelButton);
    }
    public void SelectStatus(string status)
    {
      ClickStatusDropdown();
      ActionsHelper.ClickSpecificRecord(_statusCombobox, status, Times.MINUTE);
    }
    public void SelectContentLanguage(string contentLanguage)
    {
      ClickContentLanguageDropdown();
      ActionsHelper.ClickSpecificRecord(_contentLanguageOption, contentLanguage, Times.MINUTE);
    }
    public void SelectLaborUnits(string laborUnits)
    {
      ClickLaborUnitsDropdown();
      ActionsHelper.ClickSpecificRecord(_laborUnitsCombobox, laborUnits, Times.MINUTE);
    }
    public void SelectMeasurementUnits(string measurementUnits)
    {
      ActionsHelper.ClickSpecificRecord(_radioButtons, measurementUnits, Times.MINUTE);
    }
    public void SelectProject(string projectname)
    {
      ClickSelectProjectDropdown();
      ActionsHelper.ClickSpecificRecord(_projectsOptions, projectname, Times.MINUTE);
    }
    public void SelectCreatNewProject()
    {
      ClickSelectProjectDropdown();
      ActionsHelper.Click(_selectCreateNewProjectOption);
    }
    public void WaitUntilSpinnerIsNotVisible() => ActionsHelper.IsElementInvisible(By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: none;\"]"));
    public void WaitUntilEstimatePopupIsNotVisible() => ActionsHelper.IsElementInvisible(By.Id("estimatePopupContent"));
  }
}
