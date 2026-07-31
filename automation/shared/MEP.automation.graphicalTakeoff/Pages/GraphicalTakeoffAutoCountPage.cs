using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAutoCountPage : BasePageModel
  {
    private readonly Actions _actions;
    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAutoCountPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actions = new Actions(_webDriverManager.WebDriver);
    }

    #region By Locators

    private By _byAddMissedSymbolsToggle = By.Id("addMissedSymbolsToggle");
    private By _byAutoCountLayerComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byAutoCountLayerDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byAutoCountResultMatches = By.CssSelector("#autoCountMainContent > mep-autocount-result-matches");
    private By _byAutoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");
    private By _byAutoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    private By _byAutomatedSearchResultPanel = By.CssSelector(".panel-content-list .details-summary-marker");
    private By _byCanvasAnnotationToolBarDisabled = By.CssSelector("[class=\"canvas-toolbar-controls toolbar-disabled\"]");
    private By _byClickCloseAutoCountModalReviewOnDrawing = By.Id("autoCountSearchResultCloseButton");
    private By _byClickCloseAutoCountSidePanelButton = By.CssSelector("#closeRightCanvasPanelBtn");
    private By _byClickDrawAndContinueButton = By.Id("autoCountSearchResultDrawAndContinueButton");
    private By _byCloseAutoCountResultsDialogButton = By.Id("autoCountSearchResultCloseButton");
    private By _byConfidenceSlider = By.CssSelector(".form-group .confidence-slider-container input[type='range']");
    private By _byCreatePrimarySearchButton = By.Id("createPrimarySearchButton");
    private By _byCreateSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _byCreateSecondarySearchButton = By.Id("createSecondarySearchButton");
    private By _byDeleteAutoCountButton = By.CssSelector(".searchItemDelete");
    private By _byDeleteSecondaryAutoCountButton = By.CssSelector("[class=\"ticons ticons-trash_outline searchItemDelete\"]");
    private By _byDeselectedResultCheckbox = By.CssSelector("[class=\"ticons ticons-check_box_outline_blank\"]");
    private By _byDrawAndCloseButton = By.CssSelector("[data-product-id='autoCountSearchDrawAndCloseResultsButton']"); private By _byEditSearchAreaButton = By.Id("createSearchEditSelectionButton");
    private By _byEditSearchButton = By.Id("autoCountSearchResultEditSearchButton");
    private By _byEndRotationSlider = By.Id("createSearchCustomRotationEnd");
    private By _byIntervalSlider = By.Id("createSearchCustomRotationInterval");
    private By _byItemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");
    private By _byNewSearchAutoCountButton = By.Id("newSearchButton");
    private By _byOpenRepeatSearchDialogButton = By.Id("openRepeatSearchDialogButton");
    private By _byPrimarySearchResultRow = By.CssSelector("[class='dx-item dx-accordion-item dx-accordion-item-closed']");
    private By _byRepeatSearchButton = By.Id("repeatSearchButton");
    private By _byRepeatSearchCheckBox = By.CssSelector("[class=\"theme-checkbox-label\"]");
    private By _byRerunSearchButton = By.Id("rerunSearchButton");
    private By _byResultsModalUncountedSearchResults = By.CssSelector("[class=\"selected-count-value\"]");
    private By _byReturnedSearchConfidenceSlider = By.XPath("//div[@id='searchConfidence']//input[@type='range']");
    private By _byReviewInGridButton = By.CssSelector("[data-test-id='toggleToAutoCountReviewInGrid']");
    private By _byReviewOnDrawingButton = By.CssSelector("[data-test-id='toggleToAutoCountReviewOnDrawing']");
    private By _byReviewOnDrawingUncountedResults = By.CssSelector("[class=\"selected-count-value\"]");
    private By _byRotationOptions = By.Id("createSearchRotationSelect");
    private By _bySearchAreaImage = By.CssSelector("[class=\"search-pattern-image\"]");
    private By _bySearchResultNameReviewPane = By.XPath("//div[@id='autoCountSearchResultName']");
    private By _bySecondarySearchFirstResultCount = By.XPath("//ul[@id='subSearchesList']//div[@class='searchItemMatches']");
    private By _bySecondarySearchIcon = By.CssSelector(".grid-container > div:nth-of-type(1) .ticons-search");
    private By _byStartRotationSlider = By.Id("createSearchCustomRotationStart");
    private By _byPrimarySearchResultsModal = By.Id("autoCountSearchResult");
    private By _byReviewOnDrawingUncountedResultsSecondary = By.CssSelector("mep-autocount-review-panel .selected-count-value");

    #endregion By Locators

    #region Methods

    public static double ConvertRange(
      double originalStart, double originalEnd,
      double newStart, double newEnd,
      double value)
    {
      double scale = (newEnd - newStart) / (originalEnd - originalStart);
      return newStart + ((value - originalStart) * scale);
    }

    public void ClickAddMissedSymbolsToggle() => ActionsHelper.Click(_byAddMissedSymbolsToggle);

    public void ClickAutoCountLayerDropdown() => ActionsHelper.Click(_byAutoCountLayerDropdown, index: 5);

    public void ClickCloseAutoCountModalReviewOnDrawing() => ActionsHelper.Click(_byClickCloseAutoCountModalReviewOnDrawing, index: 1);

    public void ClickCloseAutoCountResultsDialogButton() => ActionsHelper.Click(_byCloseAutoCountResultsDialogButton);

    public void ClickCloseAutoCountSidePanelButton() => ActionsHelper.Click(_byClickCloseAutoCountSidePanelButton);

    public void ClickCreatePrimarySearchButton() => ActionsHelper.Click(_byCreatePrimarySearchButton);

    public void ClickCreateSecondarySearchButton() => ActionsHelper.Click(_byCreateSecondarySearchButton);

    public void ClickDeleteAutoCountButton()
    {
      try
      {
        ActionsHelper.Click(_byDeleteAutoCountButton);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byDeleteAutoCountButton);
      }
    }

    public void ClickDeleteSecondaryCountButton()
    {
      try
      {
        ActionsHelper.Click(_byDeleteSecondaryAutoCountButton, index: 1);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byDeleteSecondaryAutoCountButton, index: 1);
      }
    }

    public void ClickDrawAndCloseButton(int index = 0) => ActionsHelper.Click(_byDrawAndCloseButton, index);

    public void ClickDrawAndContinueButton(int index =0) => ActionsHelper.Click(_byClickDrawAndContinueButton, index);

    public void ClickEditSearchAreaButton() => ActionsHelper.Click(_byEditSearchAreaButton);

    public void ClickEditSearchButton() => ActionsHelper.Click(_byEditSearchButton);

    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(_byNewSearchAutoCountButton);

    public void ClickOnReturnedPrimarySearchResult(int index)
    {
      try
      {
        ActionsHelper.Click(_byAutoCountSidePanelPrimarySearchCount, index);
      }
      catch (StaleElementReferenceException)
      {
        ActionsHelper.Click(_byAutoCountSidePanelPrimarySearchCount, index);
      }
    }

    public void ClickOnReturnedSecondarySearchResult(int index)
    {
      try
      {
        ActionsHelper.Click(_bySecondarySearchFirstResultCount, index: index);
      }
      catch (StaleElementReferenceException)
      {
        ActionsHelper.Click(_bySecondarySearchFirstResultCount, index: index);
      }
    }

    public void ClickOpenRepeatSearchDialogButton() => ActionsHelper.Click(_byOpenRepeatSearchDialogButton);

    public void ClickRepeatSearchButton() => ActionsHelper.Click(_byRepeatSearchButton);

    public void ClickRepeatSearchCheckbox(int index) => ActionsHelper.Click(_byRepeatSearchCheckBox, index: index);

    public void ClickRerunSearchButton() => ActionsHelper.Click(_byRerunSearchButton);

    public void ClickReviewInGridButton() => ActionsHelper.Click(_byReviewInGridButton);

    public void ClickReviewOnDrawingButton(int index = 0) => ActionsHelper.Click(_byReviewOnDrawingButton, index: index);

    public void ClickRotationOption(string rotationOption) => ActionsHelper.ClickOnEqualText(_byItemToSelectInRotationOptionDropdown, rotationOption);

    public void ClickRotationOptionDropdown() => ActionsHelper.Click(_byRotationOptions);

    public void ClickSecondarySearchIcon() => ActionsHelper.Click(_bySecondarySearchIcon);

    public void ClickSpecificRecordAutoCountLayerComboBox(string layerName) => ActionsHelper.ClickOnEqualText(_byAutoCountLayerComboBox, layerName);

    public void ClickToExpandAutomatedSearchResultPanel(int index)
    {
      ActionsHelper.Click(_byAutomatedSearchResultPanel, index: index);
    }

    public void ClickToExpandPrimarySearchResultPanel()
    {
      ActionsHelper.ClickWithOffset(_byDeleteAutoCountButton, 25, 0);
    }

    public bool IsDisabledCanvasToolBarDisplayed() => ActionsHelper.IsElementDisplayed(_byCanvasAnnotationToolBarDisabled);

    public bool IsReviewInGridDisplayed()
    {
      var elements = WebDriver.FindElements(_byAutoCountResultMatches);
      return elements.Count > 0 && elements[0].Displayed;
    }

    public bool IsSearchAreaImageDisplayed() => ActionsHelper.IsElementDisplayed(_bySearchAreaImage);

    public void MoveAutoCountSliderToValue(By locatorToClickOn, int targetValue)
    {
      // Click on the slider to focus
      ActionsHelper.Click(locatorToClickOn);

      // Find the slider element
      var slider = WebDriver.FindElement(locatorToClickOn);

      // Get the minimum and maximum values of the slider
      int minValue = int.Parse(slider.GetAttribute("min"));
      int maxValue = int.Parse(slider.GetAttribute("max"));

      // Calculate how many left key presses are needed to reach the min value
      int currentValue = int.Parse(slider.GetAttribute("value"));
      int leftKeyPresses = currentValue - minValue;

      // Reset slider to the min value using left key presses
      for (int i = 0; i < leftKeyPresses; i++)
      {
        _actions.SendKeys(Keys.Left);
      }
      _actions.Perform(); // Perform left key presses to reset to min

      // determine how many right key presses are needed to reach the target value
      int rightKeyPresses = targetValue - minValue;
      for (int i = 0; i < rightKeyPresses; i++)
      {
        _actions.SendKeys(Keys.Right);
      }
      _actions.Perform();
    }

    public void MoveConfidenceSliderToValue(int confidenceSliderValue)
    {
      MoveAutoCountSliderToValue(_byConfidenceSlider, confidenceSliderValue);
    }

    public void MoveCustomRotationEndSliderToValue(int customRotationEndValue)
    {
      MoveAutoCountSliderToValue(_byEndRotationSlider, customRotationEndValue);
    }

    public void MoveCustomRotationStartSliderToValue(int customRotationStartValue)
    {
      MoveAutoCountSliderToValue(_byStartRotationSlider, customRotationStartValue);
    }

    public void MoveIntervalDegreesSliderToValue(int intervalSliderValue)
    {
      MoveAutoCountSliderToValue(_byIntervalSlider, intervalSliderValue);
    }

    public void MoveReturnedSearchConfidenceSliderToValue(int confidenceSliderValue)
    {
      MoveAutoCountSliderToValue(_byReturnedSearchConfidenceSlider, confidenceSliderValue);
    }

    public void MoveToPrimarySearchResultPanel() => ActionsHelper.MoveToElement(_byPrimarySearchResultRow);

    public void MoveToSecondarySearchResultCount() => ActionsHelper.MoveToElement(_bySecondarySearchFirstResultCount);

    public int ReturnCountOfDeselectedSearchResults() => ActionsHelper.ReturnCount(_byDeselectedResultCheckbox);

    public string ReturnTextAutoCountSearchCount(int index)
    {
      try
      {
        return ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchCount, index: index);
      }
      catch (StaleElementReferenceException)
      {
        return ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchCount, index: index);
      }
    }

    public string ReturnTextAutoCountSearchName(int index)
    {
      try
      {
        return ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchName, index: index);
      }
      catch (StaleElementReferenceException)
      {
        return ActionsHelper.ReturnText(_byAutoCountSidePanelPrimarySearchName, index: index);
      }
    }

    public string ReturnTextResultsModalUncountedSearchResults() => ActionsHelper.ReturnText(_byResultsModalUncountedSearchResults);

    public string ReturnTextReviewOnDrawingUncountedResults() => ActionsHelper.ReturnText(_byReviewOnDrawingUncountedResults);

    public void WaitForTextReviewOnDrawingUncountedResults()
    {
      try
      {
        WaitHelper.WaitUntilTextIsPresentInElementLocated(_byReviewOnDrawingUncountedResults, "0 / 4");
      }
      catch (StaleElementReferenceException)
      {
        WaitHelper.WaitUntilTextIsPresentInElementLocated(_byReviewOnDrawingUncountedResults, "0 / 4");
      }
    }

    public string ReturnTextSearchResultNameReviewPanel() => ActionsHelper.ReturnText(_bySearchResultNameReviewPane);

    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount)
    {
      ActionsHelper.Clear(_byCreateSearchNameAutoCount);
      ActionsHelper.SendKeys(_byCreateSearchNameAutoCount, searchNameAutoCount);
    }

    public void WaitForVisibilityOfFirstReturnedPrimarySearchResults()
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byAutoCountSidePanelPrimarySearchCount, 600000);
      }
      catch (StaleElementReferenceException)
      {
        WaitHelper.WaitUntilElementIsVisible(_byAutoCountSidePanelPrimarySearchCount, 600000);
      }
    }

    public void WaitForInvisibilityOfFirstReturnedPrimarySearchResults() => WaitHelper.WaitUntilElementIsInvisible(_byAutoCountSidePanelPrimarySearchCount, 600000);

    public void WaitForVisibilityOfFirstReturnedSecondarySearchResultCount() => WaitHelper.WaitUntilElementIsVisible(_bySecondarySearchFirstResultCount, 600000);

    public void WaitForInvisibilityOfPrimarySearchResultsModal() => WaitHelper.WaitUntilElementIsInvisible(_byPrimarySearchResultsModal, 600000);
    public void WaitForDrawCountToUpdate(string drawCount) => WaitHelper.WaitUntilElementWithEqualTextIsClickable(_byReviewOnDrawingUncountedResults, drawCount);

    public void WaitForTextReviewOnDrawingUncountedResultsSecondary()
    {
      var js = (IJavaScriptExecutor)WebDriver;
      WaitHelper.WaitUntil(_ =>
      {
        var text = js.ExecuteScript("return document.querySelector('mep-autocount-review-panel .selected-count-value')?.textContent?.trim();") as string;
        Console.WriteLine($"[POLLING] Current value: '{text}'");
        return text == "0 / 4";
      });
    }

    public string ReturnTextReviewOnDrawingUncountedResultsSecondary()
    {
      var js = (IJavaScriptExecutor)WebDriver;
      return js.ExecuteScript("return document.querySelector('mep-autocount-review-panel .selected-count-value')?.textContent?.trim();") as string;
    }
    #endregion Methods
  }
}
