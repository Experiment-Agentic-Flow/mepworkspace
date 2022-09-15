using hcui_e2e.Pages.TakeoffOptions;
using MEP.automation.core;
using MEP.automation.core.Values;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.Estimates
{
  [Binding]
  public class EstimatesPage : BasePageModel
  {
    public WebDriverManager _webDriverManager;
    public EstimatePopUpPage _estimatePopUpPage;

    public EstimatesPage(WebDriverManager webDriverManager, EstimatePopUpPage estimatePopUpPage) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _estimatePopUpPage = estimatePopUpPage;
    }

    public string estimateName;

    private By _byEstimatesMenu = By.Id("menuEstimates");
    private By _byCreateEstimateButton = By.Id("createEstimate");
    private By _byWithoutDrawingContainer = By.CssSelector(".takeoff-without-container");
    private By _byWithDrawingContainer = By.CssSelector(".takeoff-continue-container");

    //Elements
    private IWebElement _createEstimateButton => WebDriver.FindElement(By.Id("createEstimate"));
    private IWebElement _createEstimateButtonFromProjectPage => WebDriver.FindElement(By.Id("createEstimateFromProjectsPage"));
    private IWebElement _editEstimateButton => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _deleteEstimateButton => WebDriver.FindElement(By.Id("deleteButton"));
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _cancelDeleteButton => WebDriver.FindElement(By.Id("modalCancel"));
    private IWebElement _filterEstimatesTextbox => WebDriver.FindElement(By.CssSelector(".dx-texteditor-input"));
    private IWebElement _focusedFilterEstimatesTextbox => WebDriver.FindElement(By.CssSelector(".dx-datagrid-search-panel .dx-show-invalid-badge .dx-textbox .dx-texteditor .dx-editor-outlined .dx-searchbox .dx-show-clear-button .dx-widget .dx-texteditor-empty"));
    private IReadOnlyCollection<IWebElement> _allEstimatesDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IWebElement _firstEstimate => _allEstimatesDisplayed.ElementAt(0);
    private IWebElement _estimateName => WebDriver.FindElement(By.CssSelector("div[title='" + estimateName + "']"));
    private IWebElement _noEstimatesTextDisplayed => WebDriver.FindElement(By.Id("noItemsMessage"));
    private IWebElement _clearSearchIcon => WebDriver.FindElement(By.CssSelector(".dx-datagrid-search-panel .dx-texteditor-buttons-container .dx-icon"));
    private IWebElement _estimatesMenu => WebDriver.FindElement(By.Id("menuEstimates"));

    //Methods
    public bool IsCreateEstimateButtonDisplayed => ActionsHelper.IsElementVisible(By.Id("createEstimate"), Times.MINUTE);
    public void ClickCreateEstimateButton()
    {
      ActionsHelper.IsElementVisible(By.Id("createEstimate"), Times.MINUTE);
      ActionsHelper.Click(_createEstimateButton);
    }

    public void ClickCreateEstimateButtonFromProjectPage()
    {
      ActionsHelper.IsElementVisible(By.Id("createEstimateFromProjectsPage"), Times.MINUTE);
      ActionsHelper.Click(_createEstimateButtonFromProjectPage);
    }

    public void ClickEditEstimateButton()
    {
      ActionsHelper.IsElementVisible(By.Id("editButton"), Times.MINUTE);
      ActionsHelper.Click(_editEstimateButton);
    }

    public void ClickDeleteEstimateButton()
    {
      ActionsHelper.IsElementVisible(By.Id("deleteButton"), Times.MINUTE);
      ActionsHelper.Click(_deleteEstimateButton);
    }

    public void ClickYesDeleteButton()
    {
      ActionsHelper.IsElementVisible(By.Id("modalSubmit"), Times.MINUTE);
      ActionsHelper.Click(_yesDeleteButton);
      ActionsHelper.IsElementVisible(By.Id("noItemsMessage"), Times.MINUTE);
    }

    public void ClickCancelDeleteButton()
    {
      ActionsHelper.IsElementVisible(By.Id("modalCancel"), Times.MINUTE);
      ActionsHelper.Click(_cancelDeleteButton);
    }

    public void ClickEstimatesLink()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      //WaitHelper.WaitUntilElementIsVisible(_byEstimatesMenu);
      WaitHelper.WaitUntilElementExists(_byEstimatesMenu);
      projectsPage.WaitUntilSpinnerIsNotVisible();
      WaitHelper.WaitUntilTextToBePresentInElement(_estimatesMenu, "Estimates");
      WaitHelper.WaitUntilElementIsVisible(_byWithDrawingContainer);
      WaitHelper.WaitUntilElementIsVisible(_byWithoutDrawingContainer);
      NavigationHelper.ClickOnNavigationLink(_estimatesMenu);
      projectsPage.WaitUntilSpinnerIsNotVisible();
      WaitHelper.WaitUntilElementExists(_byCreateEstimateButton);
      WaitHelper.WaitUntilUrlContains("estimates", Times.MINUTE);
    }

    public void EnterValueInFilterEstimatesTextbox(string value)
    {
      ActionsHelper.IsElementVisible(By.CssSelector(".dx-texteditor-input"), Times.MINUTE);
      ActionsHelper.SendKeys(_filterEstimatesTextbox, value);
    }

    public int CountOfAllEstimatesDisplayed() => ActionsHelper.ReturnCount(_allEstimatesDisplayed, By.CssSelector("[data-test-field=\"name\"]"), Times.THIRTY_SECONDS);

    public void ClickFirstEstimateDisplayed(string estimateName)
    {
      ActionsHelper.IsElementVisible(By.CssSelector(".dx-texteditor-input"), Times.MINUTE);
      ActionsHelper.SendKeys(_filterEstimatesTextbox, estimateName);
      ActionsHelper.Click(_firstEstimate);
    }
    public void ClickOnEstimateName(string estimateName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + estimateName + "']"));
      ActionsHelper.Click(element);
    }
    public void ClickClearSearchIcon()
    {
      _estimatePopUpPage.WaitUntilSpinnerIsNotVisible();
      _estimatePopUpPage.WaitUntilEstimatePopupIsNotVisible();
      ActionsHelper.Click(_clearSearchIcon);
    }
    public void DoubleClickFirstEstimateDisplayed()
    {
      ActionsHelper.MoveToElement(_firstEstimate, By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
      ActionsHelper.DoubleClick(_firstEstimate, By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
    }
    public bool IsNoEstimatesTextDisplayed()
    {
      return ActionsHelper.IsElementDisplayed(_noEstimatesTextDisplayed, Times.MINUTE);
    }
    public bool IsEstimateDisplayedInGrid(string estimateName)
    {
      bool isDisplayed;
      try
      {
        isDisplayed = ActionsHelper.IsElementDisplayed(_estimateName, Times.MINUTE);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }
  }
}
