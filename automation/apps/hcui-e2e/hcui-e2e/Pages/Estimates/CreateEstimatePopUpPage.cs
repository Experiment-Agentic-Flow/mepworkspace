using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace hcui_e2e.Pages
{
  public class EstimateLaborUnits
  {
    public const string TrimbleLabor = "Trimble Labor";
    public const string McaaLabor = "MCAA Labor";
  }
  public class EstimateMeasurementUnits
  {
    public const string ImperialUnit = "Imperial (feet, inches)";
    public const string MetricUnit = "Metric (centimeters, meters)";
  }
  public class EstimateContentLanguage
  {
    public const string French = "French (Switzerland)";
    public const string German = "German (Switzerland)";
  }
  public class EstimateStatus
  {
    public const string Won = "Won";
    public const string Lost = "Lost";
    public const string Draft = "Draft";
    public const string Submitted = "Submitted";
  }
  public class CreateEstimateDataModel
  {
    public string BidDateTime { get; set; }
    public Dictionary<string, string> Status { get; set; }
    public Dictionary<string, string> ContentLanguage { get; set; }
    public Dictionary<string, string> LaborUnits { get; set; }
    public Dictionary<string, string> MeasurementUnits { get; set; }
  }

  public class CreateEstimatePopUpPage : BasePageModel
  {
    public CreateEstimatePopUpPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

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
    private IList<IWebElement> _projectsOptions => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));

  //Methods
    public bool IsCreateEstimatePopUpDisplayed()
    {
      ActionsHelper.MoveToElement(_createEstimatePopUpTitle, By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title"));
      return _createEstimatePopUpTitle.Displayed;
    }
    public string GetCreateEstimatePopUpTitle()
    {
      return _createEstimatePopUpTitle.Text;
    }
    public void EnterEstimateName(string estimateName)
    {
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
    public void ClickCreateButton()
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
      _statusCombobox.First(x => x.Text == status).Click();
    }
    public void SelectContentLanguage(string contentLanguage)
    {
      ClickContentLanguageDropdown();
      _contentLanguageOption.First(x => x.Text == contentLanguage).Click();
    }
    public void SelectLaborUnits(string laborUnits)
    {
      ClickLaborUnitsDropdown();
      _laborUnitsCombobox.First(x => x.Text == laborUnits).Click();
    }
    public void SelectMeasurementUnits(string measurementUnits)
    {
      _radioButtons.First(x => x.Text == measurementUnits).Click();
    }
  }
}
