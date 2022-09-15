using MEP.automation.core;
using MEP.automation.core.Helpers;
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

    // By Elements
    private By _newSearchAutoCountButton = By.Id("newSearchButton");
    private By _repeatSearchAutoCountButton = By.Id("newSearchButton");
    private By _createSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _confidenceSlider = By.Id("createSearchConfidence");
    private By _rotationOptions = By.Id("createSearchRotationSelect");
    private By _itemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");
    private By _customRotationEndSlider = By.CssSelector("div[aria-label='Till']");
    private By _customRotationStartSlider = By.CssSelector(".dx-rangeslider");
    private By _intervalSlider = By.Id("createSearchCustomRotationInterval");
    private By _createSearchButtonModalAutoCount = By.Id("createSearchButton");
    private By _autoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    private By _autoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> autoCountSidePanelPrimarySearchName => WebDriver.FindElements(_autoCountSidePanelPrimarySearchName);
    private IReadOnlyCollection<IWebElement> GetAutoCountSidePanelPrimarySearchCount()
    {
      _waitHelper.WaitUntilElementExists(_autoCountSidePanelPrimarySearchCount);

      return WebDriver.FindElements(_autoCountSidePanelPrimarySearchCount);
    }
    private IReadOnlyCollection<IWebElement> itemToSelectInRotationOptionDropdown => WebDriver.FindElements(_itemToSelectInRotationOptionDropdown);

    // IWebElement elements
    private IWebElement newSearchAutoCountButton => WebDriver.FindElement(_newSearchAutoCountButton);
    private IWebElement repeatSearchAutoCountButton => WebDriver.FindElement(_repeatSearchAutoCountButton);
    private IWebElement createSearchNameAutoCount => WebDriver.FindElement(_createSearchNameAutoCount);
    private IWebElement confidenceSlider => WebDriver.FindElement(_confidenceSlider);
    private IWebElement rotationOptions => WebDriver.FindElement(_rotationOptions);

    private IWebElement customRotationEndSlider => WebDriver.FindElement(_customRotationEndSlider);
    private IWebElement customRotationStartSlider => WebDriver.FindElement(_customRotationStartSlider);
    private IWebElement intervalSlider => WebDriver.FindElement(_intervalSlider);
    private IWebElement createSearchButtonModalAutoCount => WebDriver.FindElement(_createSearchButtonModalAutoCount);

    // Methods
    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(newSearchAutoCountButton);
    public void ClickRepeatSearchSidePanelButton() => ActionsHelper.Click(repeatSearchAutoCountButton);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(createSearchNameAutoCount, searchNameAutoCount);
    public void ClickRotationOptionAutoCountModal() => ActionsHelper.Click(rotationOptions);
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
    public void ClickCreateSearchButtonModalAutoCount() => ActionsHelper.Click(createSearchButtonModalAutoCount);
    public string ReturnTextAutoCountSearchName(int autoCountPrimarySearchNameIndex) => ActionsHelper.ReturnText(autoCountSidePanelPrimarySearchName.ElementAt(autoCountPrimarySearchNameIndex), _autoCountSidePanelPrimarySearchName);
    public string ReturTextAutoCountSearchCount(int autoCountPrimarySearchCountIndex) => ActionsHelper.ReturnText(GetAutoCountSidePanelPrimarySearchCount().ElementAt(autoCountPrimarySearchCountIndex), _autoCountSidePanelPrimarySearchCount);
    public string WaitForReturnedAutoCountSearchResult(int index) => ActionsHelper.ReturnText(GetAutoCountSidePanelPrimarySearchCount().ElementAt(index), _autoCountSidePanelPrimarySearchCount);

    public void SliderConfidencePercent(int confidenceSliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(confidenceSlider, 0, 0).ClickAndHold()
        .MoveToElement(confidenceSlider, confidenceSliderValue, 0).Release().Perform();
    }
    public void CustomRotationStartDegreesSlide(int customRotationStartValue)
    {
      //default position for start slider handle is set at 0 degrees (value = 0)

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(customRotationStartSlider, 0, 0).ClickAndHold()
        .MoveToElement(customRotationStartSlider, customRotationStartValue, 0).Release().Perform();
    }
    public void CustomRotationEndDegreesSlide(int customRotationEndValue)
    {
      // default position for end slider handle is set at 90 degrees (value = 79)

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(customRotationEndSlider, 79, 0).ClickAndHold()
        .MoveToElement(customRotationEndSlider, customRotationEndValue, 0).Release().Perform();
    }
    public void IntervalDegreesSlide(int intervalSliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(intervalSlider, 0, 0).ClickAndHold()
        .MoveToElement(intervalSlider, intervalSliderValue, 0).Release().Perform();
    }
  }
}
