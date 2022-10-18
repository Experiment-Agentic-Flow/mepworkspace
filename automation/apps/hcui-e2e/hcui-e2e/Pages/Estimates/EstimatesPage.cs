using MEP.automation.core;
using MEP.automation.core.Values;
using MEP.automation.project.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.Estimates
{
  [Binding]
  public class EstimatesPage : BasePageModel
  {
    public WebDriverManager _webDriverManager;

    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    public string estimateName;

    private By _byEstimatesMenu = By.Id("menuEstimates");
    private By _byCreateEstimateButton = By.Id("createEstimate");
    private By _byWithoutDrawingContainer = By.CssSelector(".takeoff-without-container");
    private By _byWithDrawingContainer = By.CssSelector(".takeoff-continue-container");
    private By _byEstimatePopupContent = By.Id("estimatePopupContent");
    private By _byDataTestFieldName = By.CssSelector("[data-test-field=\"name\"]");

    //Elements
    private IWebElement _createEstimateButton => WebDriver.FindElement(_byCreateEstimateButton);
    private IWebElement _createEstimateButtonFromProjectPage => WebDriver.FindElement(By.Id("createEstimateFromProjectsPage"));
    private IWebElement _editEstimateButton => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _deleteEstimateButton => WebDriver.FindElement(By.Id("deleteEstimate"));
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _cancelDeleteButton => WebDriver.FindElement(By.Id("modalCancel"));
    private IWebElement _filterEstimatesTextbox => WebDriver.FindElement(By.CssSelector(".dx-texteditor-input"));
    private IWebElement _focusedFilterEstimatesTextbox => WebDriver.FindElement(By.CssSelector(".dx-datagrid-search-panel .dx-show-invalid-badge .dx-textbox .dx-texteditor .dx-editor-outlined .dx-searchbox .dx-show-clear-button .dx-widget .dx-texteditor-empty"));
    private IReadOnlyCollection<IWebElement> _allEstimatesDisplayed => WebDriver.FindElements(_byDataTestFieldName);
    private IWebElement _firstEstimate => _allEstimatesDisplayed.ElementAt(0);
    private IWebElement _estimateName => WebDriver.FindElement(By.CssSelector("div[title='" + estimateName + "']"));
    private IWebElement _noEstimatesTextDisplayed => WebDriver.FindElement(By.Id("noItemsMessage"));
    private IWebElement _clearSearchIcon => WebDriver.FindElement(By.CssSelector(".dx-datagrid-search-panel .dx-texteditor-buttons-container .dx-icon"));
    private IWebElement _estimatesMenu => WebDriver.FindElement(_byEstimatesMenu);

    //Methods
    public bool IsCreateEstimateButtonDisplayed => ActionsHelper.IsElementVisible(By.Id("createEstimate"), Times.MINUTE);
    public void ClickCreateEstimateButton()
    {
      ActionsHelper.IsElementVisible(_byCreateEstimateButton);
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
      ActionsHelper.IsElementVisible(By.Id("deleteEstimate"), Times.MINUTE);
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

    public void IsEstimatesMenuVisible()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      WaitHelper.WaitUntilElementIsVisible(_byEstimatesMenu);
      WaitHelper.WaitUntilElementExists(_byEstimatesMenu);
      projectsPage.WaitUntilSpinnerIsNotVisible();
      WaitHelper.WaitUntilTextToBePresentInElement(_estimatesMenu, "Estimates");
      WaitHelper.WaitUntilElementIsVisible(_byWithDrawingContainer);
      WaitHelper.WaitUntilElementIsVisible(_byWithoutDrawingContainer);
    }

    public void ClickEstimatesLink()
    {
      NavigationHelper.ClickOnNavigationLink(_estimatesMenu);
    }

    public void IsEstimatesPageVisible()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      projectsPage.WaitUntilSpinnerIsNotVisible();
      WaitHelper.WaitUntilElementExists(_byCreateEstimateButton);
      WaitHelper.WaitUntilUrlContains("estimates", Times.MINUTE);
    }

    public void EnterValueInFilterEstimatesTextbox(string value)
    {
      ActionsHelper.IsElementVisible(By.CssSelector(".dx-texteditor-input"), Times.MINUTE);
      ActionsHelper.SendKeys(_filterEstimatesTextbox, value);
    }

    public int CountOfAllEstimatesDisplayed() => ActionsHelper.ReturnCount(_allEstimatesDisplayed, _byDataTestFieldName, Times.THIRTY_SECONDS);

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
      WaitUntilSpinnerIsNotVisible();
      WaitUntilEstimatePopupIsNotVisible();
      ActionsHelper.Click(_clearSearchIcon);
    }
    public void DoubleClickFirstEstimateDisplayed()
    {
      ActionsHelper.MoveToElement(_firstEstimate, _byDataTestFieldName);
      ActionsHelper.DoubleClick(_firstEstimate, _byDataTestFieldName);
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
    public void WaitUntilSpinnerIsNotVisible() => ActionsHelper.IsElementInvisible(By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]"));
    public void WaitUntilEstimatePopupIsNotVisible() => ActionsHelper.IsElementInvisible(_byEstimatePopupContent);
  }
}
