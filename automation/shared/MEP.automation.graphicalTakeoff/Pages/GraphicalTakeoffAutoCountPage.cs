using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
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

    private By _byAddMissedSymbolsToggle = By.Id("toggle");
    private By _byAutoCountLayerComboBox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byAutoCountLayerDropdown = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byAutoCountSidePanelPrimarySearchCount = By.ClassName("searchItemMatches");
    private By _byAutoCountSidePanelPrimarySearchName = By.ClassName("nameContainer");
    private By _byCanvasAnnotationToolBarDisabled = By.CssSelector("[class=\"canvas-toolbar-controls toolbar-disabled\"]");
    private By _byClickCloseAutoCountModalReviewOnDrawing = By.Id("autoCountSearchResultCloseButton");
    private By _byClickCloseAutoCountSidePanelButton = By.Id("closePanel");
    private By _byClickDrawAndContinueButton = By.Id("autoCountSearchResultDrawAndContinueButton");
    private By _byCloseAutoCountResultsDialogButton = By.Id("autoCountSearchResultCloseButton");
    private By _byConfidenceSlider = By.XPath("//dx-slider[@id='createSearchConfidence']//div[@class='dx-widget dx-slider-handle']");
    private By _byCreatePrimarySearchButton = By.Id("createPrimarySearchButton");
    private By _byCreateSecondarySearchButton = By.Id("createSecondarySearchButton");
    private By _byRerunSearchButton = By.Id("rerunSearchButton");
    private By _byOpenRepeatSearchDialogButton = By.Id("openRepeatSearchDialogButton");
    private By _byRepeatSearchButton = By.Id("repeatSearchButton");
    private By _byCreateSearchNameAutoCount = By.Id("createSearchNameInput");
    private By _byCustomRotationEndSlider = By.CssSelector("[aria-label='Till']");
    private By _byCustomRotationStartSlider = By.CssSelector("[aria-label='From']");
    private By _byDeleteAutoCountButton = By.CssSelector(".searchItemDelete");
    private By _byDeleteSecondaryAutoCountButton = By.CssSelector("[class=\"ticons ticons-trash_outline searchItemDelete\"]");
    private By _byDeselectedResultCheckbox = By.CssSelector("[class=\"ticons ticons-check_box_outline_blank\"]");
    private By _byDrawAndCloseButton = By.Id("autoCountSearchDrawAndCloseResultsButton");
    private By _byEditSearchAreaButton = By.Id("createSearchEditSelectionButton");
    private By _byEditSearchButton = By.Id("autoCountSearchResultEditSearchButton");
    private By _byIntervalSlider = By.Id("createSearchCustomRotationInterval");
    private By _byItemToSelectInRotationOptionDropdown = By.ClassName("ng-option-label");
    private By _byNewSearchAutoCountButton = By.Id("newSearchButton");
    private By _byPrimarySearchResultRow = By.CssSelector("[class='dx-item dx-accordion-item dx-accordion-item-closed']");
    private By _byRepeatSearchCheckBox = By.CssSelector("[class=\"theme-checkbox-label\"]");
    private By _byResultsModalUncountedSearchResults = By.CssSelector("[class=\"uncounted-results-title\"]");
    private By _byReturnedSearchConfidenceSlider = By.XPath("//div[@id='autoCountSearchResult']//div[@class='dx-widget dx-slider-handle']");
    private By _byReviewInGridButton = By.Id("autoCountReviewSymbolsInGridButton");
    private By _byReviewOnDrawingButton = By.Id("autoCountSearchResultReviewOnDrawing");
    private By _byReviewOnDrawingUncountedResults = By.Id("remainingSelectionCount");
    private By _byRotationOptions = By.Id("createSearchRotationSelect");
    private By _bySearchAreaImage = By.CssSelector("[class=\"search-pattern-image\"]");
    private By _bySearchResultNameReviewPane = By.XPath("//div[@id='autoCountSearchResultName']");
    private By _bySecondarySearchFirstResultCount = By.XPath("//ul[@id='subSearchesList']//div[@class='searchItemMatches']");
    private By _bySecondarySearchIcon = By.CssSelector("[class=\"ticons ticons-search\"]");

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

    public void ClickAutoCountLayerDropdown() => ActionsHelper.Click(_byAutoCountLayerDropdown, index: 7);

    public void ClickCloseAutoCountModalReviewOnDrawing() => ActionsHelper.Click(_byClickCloseAutoCountModalReviewOnDrawing, index: 1);

    public void ClickCloseAutoCountResultsDialogButton() => ActionsHelper.Click(_byCloseAutoCountResultsDialogButton);

    public void ClickCloseAutoCountSidePanelButton() => ActionsHelper.Click(_byClickCloseAutoCountSidePanelButton, 1);

    public void ClickCreatePrimarySearchButton() => ActionsHelper.Click(_byCreatePrimarySearchButton);

    public void ClickCreateSecondarySearchButton() => ActionsHelper.Click(_byCreateSecondarySearchButton);

    public void ClickRerunSearchButton() => ActionsHelper.Click(_byRerunSearchButton);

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

    public void ClickDrawAndCloseButton() => ActionsHelper.Click(_byDrawAndCloseButton, index: 1);

    public void ClickDrawAndContinueButton() => ActionsHelper.Click(_byClickDrawAndContinueButton, index: 1);

    public void ClickEditSearchAreaButton() => ActionsHelper.Click(_byEditSearchAreaButton);

    public void ClickEditSearchButton() => ActionsHelper.Click(_byEditSearchButton);

    public void ClickOpenRepeatSearchDialogButton() => ActionsHelper.Click(_byOpenRepeatSearchDialogButton);

    public void ClickNewSearchAutoCountButton() => ActionsHelper.Click(_byNewSearchAutoCountButton);

    public void ClickOnReturnedPrimarySearchResult(int index)
    {
      if (index == 0)
      {
        ActionsHelper.SafeClick(_byAutoCountSidePanelPrimarySearchCount);
      }
      else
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
    }

    public void ClickOnReturnedSecondarySearchResult(int index)
    {
      if (index == 0)
      {
        ActionsHelper.SafeClick(_bySecondarySearchFirstResultCount);
      }
      else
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
    }

    public void ClickRepeatSearchButton() => ActionsHelper.Click(_byRepeatSearchButton);

    public void ClickRepeatSearchCheckbox(int index) => ActionsHelper.Click(_byRepeatSearchCheckBox, index: index);

    public void ClickReviewInGridButton() => ActionsHelper.Click(_byReviewInGridButton);

    public void ClickReviewOnDrawingButton() => ActionsHelper.Click(_byReviewOnDrawingButton);

    public void ClickRotationOption(string rotationOption) => ActionsHelper.ClickOnEqualText(_byItemToSelectInRotationOptionDropdown, rotationOption);

    public void ClickRotationOptionDropdown() => ActionsHelper.Click(_byRotationOptions);

    public void ClickSecondarySearchIcon() => ActionsHelper.Click(_bySecondarySearchIcon);

    public void ClickSpecificRecordAutoCountLayerComboBox(string layerName) => ActionsHelper.ClickOnEqualText(_byAutoCountLayerComboBox, layerName);

    public void ClickToExpandPrimarySearchResultPanel()
    {
      ActionsHelper.SafeClickWithOffset(_byDeleteAutoCountButton, 25, 0);
    }

    public bool IsDisabledCanvasToolBarDisplayed() => ActionsHelper.IsElementDisplayed(_byCanvasAnnotationToolBarDisabled);

    public bool IsSearchAreaImageDisplayed() => ActionsHelper.IsElementDisplayed(_bySearchAreaImage);

    public void MoveConfidenceSliderToValue(int confidenceSliderValue)
    {
      MoveConfidenceSliderToPercent(_byConfidenceSlider, confidenceSliderValue);
    }

    public void MoveCustomRotationEndSliderToValue(int customRotationEndValue)
    {
      MoveSlider(_byCustomRotationEndSlider, By.CssSelector("[aria-valuenow='" + customRotationEndValue + "']"));
    }

    public void MoveCustomRotationStartSliderToValue(int customRotationStartValue)
    {
      MoveSlider(_byCustomRotationStartSlider, By.CssSelector("[aria-valuenow='" + customRotationStartValue + "']"));
    }

    public void MoveIntervalDegreesSliderToValue(int intervalSliderValue)
    {
      MoveConfidenceSliderToPercent(_byIntervalSlider, intervalSliderValue);
    }

    public void MoveReturnedSearchConfidenceSliderToValue(int confidenceSliderValue)
    {
      MoveConfidenceSliderToPercent(_byReturnedSearchConfidenceSlider, confidenceSliderValue);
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

    public string ReturnTextSearchResultNameReviewPanel() => ActionsHelper.ReturnText(_bySearchResultNameReviewPane);

    public void SendKeysCreateSearchNameFieldAutoCount(string searchNameAutoCount)
    {
      ActionsHelper.Clear(_byCreateSearchNameAutoCount);
      ActionsHelper.SendKeys(_byCreateSearchNameAutoCount, searchNameAutoCount);
    }

    public void WaitForVisibilityOfFirstReturnedPrimarySearchResults() => WaitHelper.WaitUntilElementIsVisible(_byAutoCountSidePanelPrimarySearchCount, 300000);

    public void WaitForVisibilityOfFirstReturnedSecondarySearchResultCount() => WaitHelper.WaitUntilElementIsVisible(_bySecondarySearchFirstResultCount, 300000);

    private void MoveConfidenceSliderToPercent(By locatorToClickOn, int confidencePercent)
    {
      ActionsHelper.Click(locatorToClickOn);
      for (int i = 0; i < 82; i++)
      {
        _actions.SendKeys(Keys.Left);
      }
      _actions.Perform();

      for (int i = 0; i < confidencePercent - 1; i++)
      {
        _actions.SendKeys(Keys.Right);
      }
      _actions.Perform();
    }

    private void MoveSlider(By locatorToClickOn, By locatorToStopOn, string directionToMoveSlider = "right")
    {
      ActionsHelper.Click(locatorToClickOn);

      for (int i = 0; i < 100; i++)
      {
        _actions.Reset();

        if (ActionsHelper.DoesElementExist(locatorToStopOn, Times.ONE_HUNDRED_MS))
        {
          // stop moving slider
          break;
        }

        if (directionToMoveSlider == "left")
        {
          _actions.SendKeys(Keys.ArrowLeft).Perform();
        }
        else
        {
          _actions.SendKeys(Keys.ArrowRight).Perform();
        }

        if (i == 99)
        {
          throw new Exception($"The slider could not be moved to the appropriate location!");
        }
      }
    }

    #endregion Methods
  }
}
