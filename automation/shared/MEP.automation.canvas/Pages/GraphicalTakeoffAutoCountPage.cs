using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public enum RotationOption
  {
    OriginalRotation,
    NinetyDegrees,
    CustomRotations
  }

  public class GraphicalTakeoffAutoCountPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public GraphicalTakeoffAutoCountPage(WebDriverManager WebDriverManager, WaitHelper waitHelper) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _waitHelper = waitHelper;
    }

    #region By Locators
    private By _byAutoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");
    private By _byAutoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    private By _byNewSearchAutoCountButton = By.Id("newSearchButton");
    private By _byRepeatSearchAutoCountButton = By.Id("newSearchButton");
    private By _byConfidenceSlider = By.Id("createSearchConfidence");
    private By _byCreateSearchButtonModalAutoCount = By.Id("createSearchButton");
    private By _byCreateSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _byCustomRotationEndSlider = By.CssSelector("div[aria-label='Till']");
    private By _byCustomRotationStartSlider = By.CssSelector(".dx-rangeslider");
    private By _byIntervalSlider = By.Id("createSearchCustomRotationInterval");
    private By _byItemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");
    private By _byRotationOptions = By.Id("createSearchRotationSelect");
    private By _byDeleteAutoCountButton = By.CssSelector(".searchItemDelete");
    #endregion

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> autoCountSidePanelPrimarySearchName => WebDriver.FindElements(_byAutoCountSidePanelPrimarySearchName);
    private IReadOnlyCollection<IWebElement> GetAutoCountSidePanelPrimarySearchCount()
    {
      _waitHelper.WaitUntilElementExists(_byAutoCountSidePanelPrimarySearchCount);

      return WebDriver.FindElements(_byAutoCountSidePanelPrimarySearchCount);
    }
    private IReadOnlyCollection<IWebElement> itemToSelectInRotationOptionDropdown => WebDriver.FindElements(_byItemToSelectInRotationOptionDropdown);

    #region Methods
    public void ClickDeleteAutoCountButton() => ActionsHelper.Click(_byDeleteAutoCountButton);
    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(_byNewSearchAutoCountButton);
    public void ClickRepeatSearchSidePanelButton() => ActionsHelper.Click(_byRepeatSearchAutoCountButton);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(_byCreateSearchNameAutoCount, searchNameAutoCount);
    public void ClickRotationOptionAutoCountModal() => ActionsHelper.Click(_byRotationOptions);
    public void SelectItemFromRotationOptionDropdown(RotationOption rotationOption)
    {
      string rotationOptionText;

      switch (rotationOption)
      {
        case RotationOption.OriginalRotation:
          rotationOptionText = "Original Rotation";
          break;

        case RotationOption.NinetyDegrees:
          rotationOptionText = "90° Rotations";
          break;

        case RotationOption.CustomRotations:
          rotationOptionText = "Custom Rotations";
          break;

        default:
          rotationOptionText = "Original Rotation";
          break;
      }

      ActionsHelper.ClickOnMatchingText(itemToSelectInRotationOptionDropdown.FirstOrDefault(), rotationOptionText, elementNames: itemToSelectInRotationOptionDropdown);
    }
    public void ClickCreateSearchButtonModalAutoCount() => ActionsHelper.Click(_byCreateSearchButtonModalAutoCount);
    public string ReturnTextAutoCountSearchName(int autoCountPrimarySearchNameIndex) => ActionsHelper.ReturnText(autoCountSidePanelPrimarySearchName.ElementAt(autoCountPrimarySearchNameIndex), _byAutoCountSidePanelPrimarySearchName);
    public string ReturTextAutoCountSearchCount(int autoCountPrimarySearchCountIndex) => ActionsHelper.ReturnText(GetAutoCountSidePanelPrimarySearchCount().ElementAt(autoCountPrimarySearchCountIndex), _byAutoCountSidePanelPrimarySearchCount);
    public string WaitForReturnedAutoCountSearchResult(int index) => ActionsHelper.ReturnText(GetAutoCountSidePanelPrimarySearchCount().ElementAt(index), _byAutoCountSidePanelPrimarySearchCount);
    public void SliderConfidencePercent(int confidenceSliderValue, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      var confidenceSlider = _waitHelper.WaitUntilElementIsClickable(_byConfidenceSlider, maxWaitMs);
      actions.MoveToElement(confidenceSlider, 0, 14).ClickAndHold()
        .MoveToElement(confidenceSlider, confidenceSliderValue, 14).Release().Perform();
    }
    public void CustomRotationStartDegreesSlide(int customRotationStartValue, double maxWaitMs = Times.MINUTE)
    {
      //default position for start slider handle is set at 0 degrees (value = 0)

      Actions actions = new Actions(_webDriverManager.WebDriver);
      var customRotationStartSlider = _waitHelper.WaitUntilElementIsClickable(_byCustomRotationStartSlider, maxWaitMs);
      actions.MoveToElement(customRotationStartSlider, 0, 0).ClickAndHold()
        .MoveToElement(customRotationStartSlider, customRotationStartValue, 0).Release().Perform();
    }
    public void CustomRotationEndDegreesSlide(int customRotationEndValue, double maxWaitMs = Times.MINUTE)
    {
      // default position for end slider handle is set at 90 degrees (value = 79)

      Actions actions = new Actions(_webDriverManager.WebDriver);
      var customRotationEndSlider = _waitHelper.WaitUntilElementIsClickable(_byCustomRotationEndSlider, maxWaitMs);
      actions.MoveToElement(customRotationEndSlider, 79, 0).ClickAndHold()
        .MoveToElement(customRotationEndSlider, customRotationEndValue, 0).Release().Perform();
    }
    public void IntervalDegreesSlide(int intervalSliderValue, double maxWaitMs = Times.MINUTE)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      var intervalSlider = _waitHelper.WaitUntilElementIsClickable(_byIntervalSlider, maxWaitMs);
      actions.MoveToElement(intervalSlider, 0, 0).ClickAndHold()
        .MoveToElement(intervalSlider, intervalSliderValue, 0).Release().Perform();
    }
    #endregion
  }
}
