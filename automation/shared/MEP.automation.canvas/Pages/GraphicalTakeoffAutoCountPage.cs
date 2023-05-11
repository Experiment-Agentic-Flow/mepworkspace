using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using Xunit.Sdk;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAutoCountPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private readonly Actions _actions;
    private readonly WaitHelper _waitHelper;

    public GraphicalTakeoffAutoCountPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    #region By Locators

    private By _byAutoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");
    private By _byAutoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    private By _byConfidenceSlider = By.Id("createSearchConfidence");
    private By _byCreateSearchButtonModalAutoCount = By.Id("createSearchButton");
    private By _byCreateSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _byCustomRotationEndSlider = By.CssSelector("div[aria-label='Till']");
    private By _byCustomRotationStartSlider = By.CssSelector(".dx-rangeslider");
    private By _byDeleteAutoCountButton = By.CssSelector(".searchItemDelete");
    private By _byIntervalSlider = By.Id("createSearchCustomRotationInterval");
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
    public void MoveConfidenceSliderToValue(int confidenceSliderValue)
    {
      var confidenceSlider = _waitHelper.WaitUntilElementIsClickable(_byConfidenceSlider);
      _actions.MoveToElement(confidenceSlider, 0, 14).ClickAndHold()
        .MoveToElement(confidenceSlider, confidenceSliderValue, 14).Release().Perform();
    }
    public void MoveCustomRotationStartSliderToValue(int customRotationStartValue)
    {
      //default position for start slider handle is set at 0 degrees (value = 0)
      var customRotationStartSlider = _waitHelper.WaitUntilElementIsClickable(_byCustomRotationStartSlider);
      _actions.MoveToElement(customRotationStartSlider, 0, 0).ClickAndHold()
        .MoveToElement(customRotationStartSlider, customRotationStartValue, 0).Release().Perform();
    }
    public void MoveCustomRotationEndSliderToValue(int customRotationEndValue)
    {
      // default position for end slider handle is set at 90 degrees (value = 79)
      var customRotationEndSlider = _waitHelper.WaitUntilElementIsClickable(_byCustomRotationEndSlider);
      _actions.MoveToElement(customRotationEndSlider, 79, 0).ClickAndHold()
        .MoveToElement(customRotationEndSlider, customRotationEndValue, 0).Release().Perform();
    }
    public void MoveIntervalDegreesSliderToValue(int intervalSliderValue)
    {
      var intervalSlider = _waitHelper.WaitUntilElementIsClickable(_byIntervalSlider);
      _actions.MoveToElement(intervalSlider, 0, 0).ClickAndHold()
        .MoveToElement(intervalSlider, intervalSliderValue, 0).Release().Perform();
    }
    public string ReturnTextAutoCountSearchName(int index) => ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchName, index: index);
    public string ReturnTextAutoCountSearchCount(int index) => ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchCount, index: index);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(_byCreateSearchNameAutoCount, searchNameAutoCount);
    public void WaitForVisibilityOfFirstReturnedPrimarySearchResults() => WaitHelper.WaitUntilElementIsVisible(_byAutoCountSidePanelPrimarySearchCount, 300000);

    #endregion
  }
}
