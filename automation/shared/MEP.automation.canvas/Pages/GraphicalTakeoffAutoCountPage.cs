using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAutoCountPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public GraphicalTakeoffAutoCountPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byAutoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");
    private By _byAutoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    public By _byConfidenceSlider = By.Id("createSearchConfidence");
    private By _byCreateSearchButtonModalAutoCount = By.Id("createSearchButton");
    private By _byCreateSearchNameAutoCount = By.Id("createSearchNameInput");
    public By _byCustomRotationEndSlider = By.CssSelector("div[aria-label='Till']");
    public By _byCustomRotationStartSlider = By.CssSelector(".dx-rangeslider");
    private By _byDeleteAutoCountButton = By.CssSelector(".searchItemDelete");
    public By _byIntervalSlider = By.Id("createSearchCustomRotationInterval");
    private By _byItemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");
    private By _byLaunchRepeatSearchButton = By.Id("repeatSearchButton");
    private By _byNewSearchAutoCountButton = By.Id("newSearchButton");
    private By _byRepeatSearchCheckBox = By.CssSelector("[class=\"theme-checkbox-label\"]");
    private By _byRotationOptions = By.Id("createSearchRotationSelect");
    
    #endregion

    #region Methods

    public void ClickCreateSearchButtonModalAutoCount() => ActionsHelper.Click(_byCreateSearchButtonModalAutoCount);
    public void ClickDeleteAutoCountButton() => ActionsHelper.Click(_byDeleteAutoCountButton);
    public void ClickLaunchRepeatSearchButton() => ActionsHelper.Click(_byLaunchRepeatSearchButton);
    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(_byNewSearchAutoCountButton);
    public void ClickRotationOptionDropdown() => ActionsHelper.Click(_byRotationOptions);
    public void ClickRotationOption(string rotationOption) => ActionsHelper.ClickOnEqualText(_byItemToSelectInRotationOptionDropdown, rotationOption);
    public void ClickRepeatSearchCheckbox(int index) => ActionsHelper.Click(_byRepeatSearchCheckBox, index: index);
    public void ClickRepeatSearchButton() => ActionsHelper.Click(_byCreateSearchButtonModalAutoCount, index: 1);
    public string ReturnTextAutoCountSearchName(int index) => ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchName, index: index);
    public string ReturnTextAutoCountSearchCount(int index) => ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchCount, index: index);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(_byCreateSearchNameAutoCount, searchNameAutoCount);
    public void WaitForVisibilityOfFirstReturnedPrimarySearchResults() => WaitHelper.WaitUntilElementIsVisible(_byAutoCountSidePanelPrimarySearchCount);

    #endregion
  }
}
