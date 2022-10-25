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
    private By _ByAutoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");
    private By _ByAutoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    private By _ByNewSearchAutoCountButton = By.Id("newSearchButton");
    private By _ByRepeatSearchAutoCountButton = By.Id("newSearchButton");
    private By _ByConfidenceSlider = By.Id("createSearchConfidence");
    private By _ByCreateSearchButtonModalAutoCount = By.Id("createSearchButton");
    private By _ByCreateSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _ByCustomRotationEndSlider = By.CssSelector("div[aria-label='Till']");
    private By _ByCustomRotationStartSlider = By.CssSelector(".dx-rangeslider");
    private By _ByIntervalSlider = By.Id("createSearchCustomRotationInterval");
    private By _ByItemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");
    private By _ByRotationOptions = By.Id("createSearchRotationSelect");
    
    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> autoCountSidePanelPrimarySearchName => WebDriver.FindElements(_ByAutoCountSidePanelPrimarySearchName);
    private IReadOnlyCollection<IWebElement> GetAutoCountSidePanelPrimarySearchCount()
    {
      _waitHelper.WaitUntilElementExists(_ByAutoCountSidePanelPrimarySearchCount);

      return WebDriver.FindElements(_ByAutoCountSidePanelPrimarySearchCount);
    }
    private IReadOnlyCollection<IWebElement> itemToSelectInRotationOptionDropdown => WebDriver.FindElements(_ByItemToSelectInRotationOptionDropdown);

    // IWebElement elements
    private IWebElement NewSearchAutoCountButton => WebDriver.FindElement(_ByNewSearchAutoCountButton);
    private IWebElement RepeatSearchAutoCountButton => WebDriver.FindElement(_ByRepeatSearchAutoCountButton);
    private IWebElement CreateSearchNameAutoCount => WebDriver.FindElement(_ByCreateSearchNameAutoCount);
    private IWebElement ConfidenceSlider => WebDriver.FindElement(_ByConfidenceSlider);
    private IWebElement RotationOptions => WebDriver.FindElement(_ByRotationOptions);
    private IWebElement CustomRotationEndSlider => WebDriver.FindElement(_ByCustomRotationEndSlider);
    private IWebElement CustomRotationStartSlider => WebDriver.FindElement(_ByCustomRotationStartSlider);
    private IWebElement IntervalSlider => WebDriver.FindElement(_ByIntervalSlider);
    private IWebElement CreateSearchButtonModalAutoCount => WebDriver.FindElement(_ByCreateSearchButtonModalAutoCount);

    // Methods
    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(NewSearchAutoCountButton);
    public void ClickRepeatSearchSidePanelButton() => ActionsHelper.Click(RepeatSearchAutoCountButton);
    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount) => ActionsHelper.SendKeys(CreateSearchNameAutoCount, searchNameAutoCount);
    public void ClickRotationOptionAutoCountModal() => ActionsHelper.Click(RotationOptions);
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
    public void ClickCreateSearchButtonModalAutoCount() => ActionsHelper.Click(CreateSearchButtonModalAutoCount);
    public string ReturnTextAutoCountSearchName(int autoCountPrimarySearchNameIndex) => ActionsHelper.ReturnText(autoCountSidePanelPrimarySearchName.ElementAt(autoCountPrimarySearchNameIndex), _ByAutoCountSidePanelPrimarySearchName);
    public string ReturTextAutoCountSearchCount(int autoCountPrimarySearchCountIndex) => ActionsHelper.ReturnText(GetAutoCountSidePanelPrimarySearchCount().ElementAt(autoCountPrimarySearchCountIndex), _ByAutoCountSidePanelPrimarySearchCount);
    public string WaitForReturnedAutoCountSearchResult(int index) => ActionsHelper.ReturnText(GetAutoCountSidePanelPrimarySearchCount().ElementAt(index), _ByAutoCountSidePanelPrimarySearchCount);
    public void SliderConfidencePercent(int confidenceSliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(ConfidenceSlider, 0, 0).ClickAndHold()
        .MoveToElement(ConfidenceSlider, confidenceSliderValue, 0).Release().Perform();
    }
    public void CustomRotationStartDegreesSlide(int customRotationStartValue)
    {
      //default position for start slider handle is set at 0 degrees (value = 0)

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(CustomRotationStartSlider, 0, 0).ClickAndHold()
        .MoveToElement(CustomRotationStartSlider, customRotationStartValue, 0).Release().Perform();
    }
    public void CustomRotationEndDegreesSlide(int customRotationEndValue)
    {
      // default position for end slider handle is set at 90 degrees (value = 79)

      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(CustomRotationEndSlider, 79, 0).ClickAndHold()
        .MoveToElement(CustomRotationEndSlider, customRotationEndValue, 0).Release().Perform();
    }
    public void IntervalDegreesSlide(int intervalSliderValue)
    {
      Actions actions = new Actions(_webDriverManager.WebDriver);
      actions.MoveToElement(IntervalSlider, 0, 0).ClickAndHold()
        .MoveToElement(IntervalSlider, intervalSliderValue, 0).Release().Perform();
    }
  }
}
