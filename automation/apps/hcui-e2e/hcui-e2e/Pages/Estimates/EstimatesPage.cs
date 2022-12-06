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

    //By locators

    private By _byClearSearchIcon = By.CssSelector(".dx-datagrid-search-panel .dx-texteditor-buttons-container .dx-icon");
    private By _byCreateEstimateButton = By.Id("createEstimate");
    private By _byCreateEstimateButtonFromProjectsPage = By.Id("createEstimateFromProjectsPage");
    private By _byDataTestFieldName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byDeleteButton = By.Id("deleteEstimate");
    private By _byEditButton = By.Id("editButton");
    private By _byEstimatesMenu = By.Id("menuEstimates");
    private By _byEstimatePopupContent = By.Id("estimatePopupContent");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalYesDelete = By.Id("modalSubmit");
    private By _byNoItemsMsg = By.Id("noItemsMessage");
    private By _byPopUp = By.CssSelector("div.dx-toolbar.dx-widget.dx-visibility-change-handler.dx-collection.dx-popup-title");
    private By _byTextBox = By.CssSelector(".dx-texteditor-input");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byWithoutDrawingContainer = By.CssSelector(".takeoff-without-container");
    private By _byWithDrawingContainer = By.CssSelector(".takeoff-continue-container");


    //Elements
    private IWebElement _cancelDeleteButton => WebDriver.FindElement(_byModalCancel);
    private IWebElement _clearSearchIcon => WebDriver.FindElement(_byClearSearchIcon);
    private IWebElement _createEstimateButton => WebDriver.FindElement(_byCreateEstimateButton);
    private IWebElement _createEstimateButtonFromProjectPage => WebDriver.FindElement(_byCreateEstimateButtonFromProjectsPage);
    private IWebElement _deleteEstimateButton => WebDriver.FindElement(_byDeleteButton);
    private IWebElement _editEstimateButton => WebDriver.FindElement(_byEditButton);
    private IWebElement _estimatesMenu => WebDriver.FindElement(_byEstimatesMenu);
    private IWebElement _filterEstimatesTextbox => WebDriver.FindElement(_byTextBox);
    private IWebElement _firstEstimate => _allEstimatesDisplayed.ElementAt(0);
    private IWebElement _yesDeleteButton => WebDriver.FindElement(_byModalYesDelete);    
    

    private IReadOnlyCollection<IWebElement> _allEstimatesDisplayed => WebDriver.FindElements(_byDataTestFieldName);

    //Methods

    public void ClickCancelDeleteButton()
    {      
      WaitHelper.WaitUntilElementIsVisible(_byModalCancel);
      ActionsHelper.Click(_cancelDeleteButton);
    }

    public void ClickClearSearchIcon()
    {
      WaitForSmallBlueSpinnerToBeInvisible();
      WaitUntilEstimatePopupIsNotVisible();
      ActionsHelper.Click(_clearSearchIcon);
    }

    public void ClickCreateEstimateButton()
    {      
      WaitHelper.WaitUntilElementIsVisible(_byCreateEstimateButton);
      ActionsHelper.Click(_createEstimateButton);
    }

    public void ClickCreateEstimateButtonFromProjectPage()
    {      
      WaitHelper.WaitUntilElementIsVisible(_byCreateEstimateButtonFromProjectsPage);
      ActionsHelper.Click(_createEstimateButtonFromProjectPage);
    }

    public void ClickDeleteEstimateButton()
    {      
      WaitHelper.WaitUntilElementIsVisible(_byDeleteButton);
      ActionsHelper.Click(_deleteEstimateButton);
    }

    public void ClickEditEstimateButton()
    {
      WaitHelper.WaitUntilElementIsVisible(_byEditButton);
      ActionsHelper.Click(_editEstimateButton);
    }

    public void ClickEstimatesLink() => NavigationHelper.ClickOnNavigationLink(_estimatesMenu);

    public void ClickFirstEstimateDisplayed(string estimateName)
    {      
      WaitHelper.WaitUntilElementIsVisible(_byTextBox);
      ActionsHelper.MoveToElement(_firstEstimate, _byDataTestFieldName);
      ActionsHelper.Click(_firstEstimate);
    }

    public void ClickOnEstimateName(string estimateName)
    {
      IWebElement element = WebDriver.FindElement(By.CssSelector("div[title='" + estimateName + "']"));
      ActionsHelper.Click(element);
    }

    public void ClickYesDeleteButton()
    {     
      WaitHelper.WaitUntilElementIsVisible(_byModalYesDelete);
      ActionsHelper.Click(_yesDeleteButton);    
      WaitHelper.WaitUntilElementIsVisible(_byNoItemsMsg);
    }

    public int CountOfAllEstimatesDisplayed() => ActionsHelper.ReturnCount(_allEstimatesDisplayed, _byDataTestFieldName, Times.THIRTY_SECONDS);

    public void DoubleClickFirstEstimateDisplayed()
    {
      ActionsHelper.MoveToElement(_firstEstimate, _byDataTestFieldName);
      ActionsHelper.DoubleClick(_firstEstimate, _byDataTestFieldName);
    }

    public void EnterValueInFilterEstimatesTextbox(string value)
    {      
      WaitHelper.WaitUntilElementIsVisible(_byTextBox);
      ActionsHelper.SendKeys(_filterEstimatesTextbox, value);
    }

    public bool IsCreateEstimateButtonDisplayed => ActionsHelper.IsElementVisible(_byCreateEstimateButton);

    public bool IsEstimateDisplayedInGrid(string estimateName)
    {
      bool isDisplayed;
      try
      {
        IWebElement EstimateName = WebDriver.FindElement(By.CssSelector("[title=\"" + estimateName + "\"]"));
        isDisplayed = ActionsHelper.IsElementDisplayed(EstimateName);
      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    public void IsEstimatesMenuVisible()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      WaitHelper.WaitUntilElementIsVisible(_byEstimatesMenu);
      WaitHelper.WaitUntilElementExists(_byEstimatesMenu);
      projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      projectsPage.WaitUntilBigBlueSpinnerIsNotVisible();
      WaitHelper.WaitUntilTextToBePresentInElement(_estimatesMenu, "Estimates");
      WaitHelper.WaitUntilElementIsVisible(_byWithDrawingContainer);
      WaitHelper.WaitUntilElementIsVisible(_byWithoutDrawingContainer);
    }    

    public void IsEstimatesPageVisible()
    {
      ProjectsPage projectsPage = new ProjectsPage(_webDriverManager);
      projectsPage.WaitForTinyBlueSpinnerToBeInvisible();
      projectsPage.WaitUntilBigBlueSpinnerIsNotVisible();
      WaitHelper.WaitUntilElementExists(_byCreateEstimateButton);
      WaitHelper.WaitUntilElementIsVisibleAndClickable(_byCreateEstimateButton);
      WaitHelper.WaitUntilUrlContains("estimates");
    }   

    public void WaitForSmallBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);    

    public void WaitUntilEstimatePopupIsNotVisible() => WaitHelper.WaitUntilElementIsInvisible(_byEstimatePopupContent);

    public void WaitUntilPopUpInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byPopUp);
  }
}
