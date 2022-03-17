using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages
{
  [Binding]
  public class EstimatesPage : BasePageModel
  {
    public WebDriverManager _webDriverManager;

    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    //Elements
    private IWebElement _createEstimateButton => WebDriver.FindElement(By.Id("createEstimate"));
    private IWebElement _editEstimateButton => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _deleteEstimateButton => WebDriver.FindElement(By.Id("deleteButton"));
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _cancelDeleteButton => WebDriver.FindElement(By.Id("modalCancel"));
    private IWebElement _filterEstimatesTextbox => WebDriver.FindElement(By.CssSelector(".dx-texteditor-input"));
    private IWebElement _focusedFilterEstimatesTextbox => WebDriver.FindElement(By.CssSelector(".dx-datagrid-search-panel .dx-show-invalid-badge .dx-textbox .dx-texteditor .dx-editor-outlined .dx-searchbox .dx-show-clear-button .dx-widget .dx-texteditor-empty"));
    private IReadOnlyCollection<IWebElement> _allEstimatesDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IWebElement _firstEstimate => _allEstimatesDisplayed.ElementAt(0);
    private IWebElement _noEstimatesTextDisplayed => WebDriver.FindElement(By.Id("noItemsMessage"));
    private IWebElement _clearSearchIcon => WebDriver.FindElement(By.CssSelector(".dx-datagrid-search-panel .dx-texteditor-buttons-container .dx-icon"));


    //Methods
    public void ClickCreateEstimateButton()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("createEstimate"));
      ActionsHelper.Click(_createEstimateButton);
    }

    public void ClickEditEstimateButton()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("editButton"));
      ActionsHelper.Click(_editEstimateButton);
    }

    public void ClickDeleteEstimateButton()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("deleteButton"));
      ActionsHelper.Click(_deleteEstimateButton);
    }

    public void ClickYesDeleteButton()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("modalSubmit"));
      ActionsHelper.Click(_yesDeleteButton);
    }

    public void ClickCancelDeleteButton()
    {
      WaitHelper.WaitUntilElementIsVisible(By.Id("modalCancel"));
      ActionsHelper.Click(_cancelDeleteButton);
    }

    public void EnterValueInFilterEstimatesTextbox(string value)
    {
      ActionsHelper.SendKeys(_filterEstimatesTextbox, value);
    }

    public int CountOfAllEstimatesDisplayed() => _allEstimatesDisplayed.Count;

    public void ClickFirstEstimateDisplayed(string estimateName)
    {
      //EnterValueInFilterEstimatesTextbox(estimateName);
      ActionsHelper.SendKeys(_filterEstimatesTextbox, estimateName);
      ActionsHelper.Click(_firstEstimate);
    }
    public void ClickClearSearchIcon(string estimateName)
    {
      //Actions action = new Actions(WebDriver);
      //ActionsHelper.Click(_filterEstimatesTextbox);
      ActionsHelper.Click(_clearSearchIcon);
      ActionsHelper.Click(_firstEstimate);
      ActionsHelper.SendKeys(_focusedFilterEstimatesTextbox, estimateName);
      //ActionsHelper.SendKeys(_filterEstimatesTextbox, estimateName);

      //action.MoveByOffset(627, 476).Perform();
      //action.SendKeys(Keys.Escape).Perform();
      //action.Release(_filterEstimatesTextbox);
    }
    public void DoubleClickFirstEstimateDisplayed()
    {
      Actions action = new Actions(WebDriver);
      action.MoveToElement(_firstEstimate).DoubleClick().Perform();
    }
    public bool IsNoEstimatesTextDisplayed()
    {
      return WebDriver.FindElement(By.Id("noItemsMessage")).Displayed;
    }
    public bool IsEstimateDisplayedInGrid(string estimateName)
    {
      bool isDisplayed;
      try
      {
        isDisplayed = WebDriver.FindElement(By.CssSelector("div[title='" + estimateName + "']")).Displayed;
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
  }
}
