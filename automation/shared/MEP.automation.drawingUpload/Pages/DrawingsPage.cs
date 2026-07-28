using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using OpenQA.Selenium.Interactions;
using OpenQA.Selenium.Support.UI;
using System;
using System.Text.RegularExpressions;

namespace MEP.automation.drawingUpload.Pages
{
  public enum FileExtension
  {
    Pdf,
    Png,
    Tif
  }

  public class DrawingsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public DrawingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    public By _byScaleOptions = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byActivatedStatusCombobox = By.XPath("(//*[@class='ng-select-container ng-has-value'])[3]");
    private By _byStatusComboboxOptions = By.CssSelector(".ng-option");
    private By _byAddDrawingsButton = By.Id("add-drawings-button");
    private By _byAddDrawingsConfirmButton = By.Id("add-drawings-confirm");
    private By _byAiScaleDetectionSpinner = By.CssSelector("[data-testid=\"pending-ai-takeoff-icon\"]");
    private By _byAssignedDrawingScale = By.CssSelector("[class=\"ng-select-container ng-has-value\"]");
    private By _byAutomatedTakeoffButton = By.CssSelector("[data-test-id=\"runAIForDrawingsMenuButton\"]");
    private By _byAutomatedTakeoffCompleteIcon = By.CssSelector("[data-testid='done-ai-takeoff-icon'] svg-icon");
    private By _byCheckedDrawing = By.CssSelector("[aria-colindex=\"1\"] [aria-checked=\"true\"]");
    private By _byConfirmDrawingDeleteButton = By.CssSelector("[class=\"btn btn-primary modal-button\"]");
    private By _byCurrentDrawingVersion = By.CssSelector("[aria-colindex=\"5\"] .dx-texteditor-input");
    private By _byDeleteDrawingsButton = By.CssSelector("[data-test-id=\"drawingsPageToolbarDeleteButton\"]");
    private By _byDocumentManagerFileItemLabel = By.CssSelector(".file-item-label");
    private By _byDocumentManagerRootFolder = By.CssSelector("[class=\"tree-item\"]");
    private By _byDownloadDrawingsButton = By.CssSelector("[data-test-id=\"downloadDrawingsMenuButton\"]");
    private By _byDrawingContainsTakeoffAnnotations = By.CssSelector("[data-test-id='has-annotations-icon']");
    private By _byDrawingName = By.CssSelector("[data-test-id=\"drawing-name-input\"]");
    private By _byDrawingNameTextField = By.CssSelector("[maxlength='250']");
    private By _byDrawingRestrictedPrompt = By.CssSelector("[class=\"dx-popup-content dx-dialog-content\"]");
    private By _byDrawingScale = By.CssSelector(".scale-label");
    private By _byDrawingsName = By.CssSelector("[data-test-id^='drawing-card-'] .drawing-name");
    private By _byDrawingStatus = By.CssSelector(".status-drop-down-wrapper span.drawing-status-badge");
    private By _byDrawingThumbnail = By.CssSelector("[data-test-id=\"drawing-thumbnail\"]");
    private By _byDrawingUploadedDate = By.CssSelector("[data-test-field=\"createdDate\"]");
    private By _byHidePreviousVersions = By.Id("hidePreviousVersions");
    private By _byJobNameTextHeader = By.ClassName("center-side-navigation");
    private By _byNoDrawingsMessage = By.CssSelector("[data-test-id=\"no-drawings\"]");
    private By _byNonActivatedScalesComboBox = By.CssSelector("[data-test-row='0'][title='No Scale Selected']");
    private By _byNonActivatedStatusComboBox = By.CssSelector("[class=\"status-drop-down-wrapper\"]");
    private By _byPreviousDrawingVersion = By.CssSelector("[aria-colindex=\"5\"] .dx-texteditor-input");
    private By _byPreviousVersionedDrawingNameTextBox = By.CssSelector("[aria-colindex=\"4\"] .dx-texteditor-input");
    private By _byRunAutomatedTakeoffButton = By.CssSelector(".buttons-section [data-product-id='runAiProcessesButton']");
    private By _byCardScaleDropdown = By.CssSelector("[data-test-id=\"drawings-page-card-scale-select\"]");
    private By _byScalesCombobox = By.CssSelector("[class=\"ng-option-label\"]");
    private By _byScalesFlyout = By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-menu-item-content\"]");
    private By _bySelectAllDrawingsCheckBox = By.CssSelector("[data-test-id=\"select-all-drawings-checkbox\"]");
    private By _bySelectDrawingVersion = By.CssSelector("[data-test-id='drawing-page-card-version-toggle'] > span");
    private By _bySelectPreviousVersionedDrawingName = By.CssSelector("[data-test-field=\"name\"][data-test-row=\"0\"]");
    private By _bySetMultipleDrawingScaleButton = By.CssSelector("[data-test-id=\"setScaleOnDrawingsMenuButton\"]");
    private By _bySetScaleButtonDisabled = By.CssSelector("#setScaleOnDrawingsMenuButton.ticons-scale.btn-disabled");
    private By _byShowPreviousVersionsButton = By.Id("showPreviousVersions");
    private By _byUploadDrawingInputField = By.CssSelector("input[type=file][data-test-id=\"upload-drawing-input\"]");
    private By _byUploadedDate = By.CssSelector("mep-drawings-page-card-footer span");
    private By _byValidationErrorMessage = By.CssSelector("span[_ngcontent-ng-c523445450]");
    private By _byVersionDrawingsContainer = By.Id("versionDrawingsContainer");
    private By _byVersionDrawingsMenuButton = By.CssSelector("[data-test-id='versionDrawingsMenuButton']");
    private By _byVersionedDrawingNameTextBox = By.CssSelector("[data-test-id='drawing-card-0'] .drawing-name");
    private By _byPreviousVersionDrawingName = By.CssSelector("mep-previous-drawings input[name='drawingName']");
    private By _byPreviousVersionDrawingVersion = By.CssSelector("mep-previous-drawings input[name='drawingVersionText']");
    private By _byPreviousVersionDrawingScale = By.CssSelector("mep-previous-drawings .drawingScaleName");
    private By _byPreviousVersionDrawingDate = By.CssSelector("mep-previous-drawings .drawingCreatedDate");
    private By _byPreviousVersionSubDrawingName = By.CssSelector(".dx-master-detail-row input[name='drawingName']");
    private By _byPreviousVersionSubDrawingVersion = By.CssSelector(".dx-master-detail-row input[name='drawingVersionText']");
    private By _byDownloadDrawingWithOptionsButton = By.CssSelector("[class=\"theme-button-primary btn-primary\"]");
    private By _byTrimbleConnectButton = By.CssSelector("[data-test-id='connectDrawingsSyncMenuButton']");
    private By _bySyncDrawingsNameToTrimbleConnect = By.CssSelector("[data-test-id=\"syncDrawingsNameToTrimbleConnect\"]");
    private By _byPublishWithAnnotationsToTrimbleConnect = By.CssSelector("[data-test-id=\"publishWithAnnotationsToConnect\"]");
    private By _byPublishButton = By.CssSelector(".dx-popup-content [data-test-id='submitExportDrawings']");
    private By _byUploadIndividualDrawingsToConnect = By.CssSelector("[data-test-id=\"uploadIndividualDrawingsToConnect\"]");
    private By _byDrawingCheckbox = By.CssSelector("[class=\"dx-checkbox-container\"]");
    private By _byDrawingSyncToaster = By.CssSelector("div.dx-toast-message[role='alert']");
    private By _byUploadImageInputField = By.CssSelector("input[type=file][id='add-image-file-input']");

    public IList<IWebElement> ScaleOptions => WebDriver.FindElements(_byScaleOptions).ToList();

    private IWebElement UploadDrawingInputField => WaitHelper.WaitUntilAllElementsArePresent(_byUploadDrawingInputField).FirstOrDefault();
    private IWebElement UploadImageInputField => WaitHelper.WaitUntilAllElementsArePresent(_byUploadImageInputField).FirstOrDefault();
    public void ClearDrawingName() => ActionsHelper.Clear(_byVersionedDrawingNameTextBox);

    public void ClearPreviousVersionedDrawingName() => ActionsHelper.Clear(_byPreviousVersionedDrawingNameTextBox);

    public void ClickActivatedStatusComboBox()
    {
      try
      {
        ActionsHelper.MoveToElement(_byNonActivatedStatusComboBox);
        ActionsHelper.Click(_byActivatedStatusCombobox);
      }
      catch (System.Exception)
      {
        ActionsHelper.MoveToElement(_byNonActivatedStatusComboBox);
        ActionsHelper.Click(_byActivatedStatusCombobox);
      }
    }

    public void ClickAddDrawingsButton() => ActionsHelper.Click(_byAddDrawingsButton);

    public void ClickAddDrawingsConfirmButton() => ActionsHelper.Click(_byAddDrawingsConfirmButton);

    public void ClickAssignedDrawingScale(int index) => ActionsHelper.Click(_byAssignedDrawingScale, index: index);

    public void ClickAutomatedTakeoffButton() => ActionsHelper.Click(_byAutomatedTakeoffButton);

    public void ClickConfirmDrawingDeleteButton() => ActionsHelper.Click(_byConfirmDrawingDeleteButton);

    public void ClickDeleteDrawingsButton() => ActionsHelper.Click(_byDeleteDrawingsButton);

    public void ClickDownloadDrawingsButton() => ActionsHelper.Click(_byDownloadDrawingsButton);

    public void ClickDrawingName() => ActionsHelper.Click(_byDrawingsName);

    public void ClickDrawingNameByIndex(int index) => ActionsHelper.Click(_byDrawingName, index: index);

    public void ClickDrawingScaleDropdownByIndex(int index) => ActionsHelper.Click(_byCardScaleDropdown, index: index);

    public void ClickDrawingVersionNumber(int index) => ActionsHelper.Click(_bySelectDrawingVersion, index: index);

    public void ClickFileItemLabel(int index) => ActionsHelper.Click(_byDocumentManagerFileItemLabel, index: index);

    public void ClickFirstDrawingThumbnail() => ActionsHelper.Click(_byDrawingThumbnail);

    public void ClickFlyoutScaleByIndex(int index) => ActionsHelper.Click(_byScalesFlyout, index: index);

    public void ClickHidePreviousVersionsButton() => ActionsHelper.Click(_byHidePreviousVersions);

    public void ClickNonActivatedScalesComboBox()
    {
      try
      {
        ActionsHelper.Click(_byNonActivatedScalesComboBox);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_byNonActivatedScalesComboBox);
      }
    }

    public void ClickNonActivatedStatusComboBox(int index) => ActionsHelper.Click(_byNonActivatedStatusComboBox, index: index);

    public void ClickOnEqualScaleText(string scale) => ActionsHelper.ClickOnEqualText(_byScalesFlyout, scale);

    public void ClickPreviousVersionedDrawingName() => ActionsHelper.Click(_bySelectPreviousVersionedDrawingName, 1);

    public void ClickRootFolder(int index) => ActionsHelper.Click(_byDocumentManagerRootFolder, index: index);

    public void ClickRunAutomatedTakeoffButton() => ActionsHelper.ClickWithOffset(_byRunAutomatedTakeoffButton, 0, 15);

    public void ClickSelectAllDrawingsCheckBox() => ActionsHelper.Click(_bySelectAllDrawingsCheckBox);

    public void ClickSetMultipleDrawingScaleButton() => ActionsHelper.Click(_bySetMultipleDrawingScaleButton);

    public void ClickShowPreviousVersionsButton() => ActionsHelper.Click(_byShowPreviousVersionsButton);

    public void ClickSpecificScaleInDropdown(string drawingScale) => ActionsHelper.ClickOnEqualText(_byScalesCombobox, drawingScale);

    public void ClickSpecificStatusInDropdown(string drawingStatus) => ActionsHelper.ClickOnEqualText(_byStatusComboboxOptions, drawingStatus);

    public void ClickUploadedDateText(int index) => ActionsHelper.Click(_byUploadedDate, index: index);

    public void ClickVersionDrawingsMenuButton() => ActionsHelper.Click(_byVersionDrawingsMenuButton);

    public void EnterDrawingVersionNumber(string versionNumber) => ActionsHelper.SendKeys(_byCurrentDrawingVersion, versionNumber + Keys.Enter);

    public void EnterPreviousVersionedDrawingVersionNumber(string versionNumber) => ActionsHelper.SendKeys(_byPreviousDrawingVersion, versionNumber + Keys.Enter);

    public bool IsDrawingAlreadySelected() => ActionsHelper.IsElementDisplayed(_byCheckedDrawing);

    public void IsDrawingContainsTakeoffAnnotations() => ActionsHelper.IsElementDisplayed(_byDrawingContainsTakeoffAnnotations);

    public bool IsScaleComboBoxPresent() => ActionsHelper.IsElementVisible(_byScalesCombobox);

    public bool IsSetScaleButtonDisabledVisible() => ActionsHelper.IsElementVisible(_bySetScaleButtonDisabled);

    public bool IsValidationErrorMessageVisible() => ActionsHelper.IsElementDisplayed(_byValidationErrorMessage);

    public bool IsVersionDrawingsContainerDisplayed() => ActionsHelper.IsElementDisplayed(_byVersionDrawingsContainer);

    public void MoveToFlyoutScaleByIndex(int index) => ActionsHelper.MoveToElementByIndex(_byScalesFlyout, index);

    public int ReturnCountOfAllDrawingScaleOptions() => ActionsHelper.ReturnCount(_byScaleOptions);

    public int ReturnCountOfAllDrawingsDisplayed() => ActionsHelper.ReturnCount(_byDrawingName);

    public string ReturnDrawingScale(int index) => ActionsHelper.ReturnText(_byDrawingScale, index);

    public string ReturnDrawingsName(int index) => ActionsHelper.ReturnText(_byDrawingsName, index);

    public string ReturnDrawingStatus(int index) => ActionsHelper.ReturnText(_byDrawingStatus, index);

    public string ReturnDrawingsVersion(int index) => ActionsHelper.ReturnText(_bySelectDrawingVersion, index);

    public string ReturnDrawingUploadedDate(int index) => ActionsHelper.ReturnText(_byDrawingUploadedDate, index);

    public string ReturnJobNameTextHeader() => ActionsHelper.ReturnText(_byJobNameTextHeader);

    public string ReturnTextAllDrawingsScales(int index) => ActionsHelper.ReturnText(_byScaleOptions, index: index);

    public string ReturnTextAssignedDrawingScale() => ActionsHelper.ReturnText(_byAssignedDrawingScale);

    public string ReturnTextDrawingName(int index)
    {
      return ActionsHelper.ReturnAttributeValue(_byDrawingName, "value", index: index);
    }

    public void WaitForTextDrawingRestrictedPrompt(string text) => WaitHelper.WaitUntilElementWithEqualTextIsClickable(_byDrawingRestrictedPrompt, text);

    public void WaitForNoDrawingsMessage() => WaitHelper.WaitUntilElementIsVisible(_byNoDrawingsMessage);

    public string ReturnTextStatusComboBox()
    {
      try
      {
        return ActionsHelper.ReturnText(_byNonActivatedStatusComboBox);
      }
      catch (System.Exception)
      {
        return ActionsHelper.ReturnText(_byNonActivatedStatusComboBox);
      }
    }

    public string ReturnTextUploadedDate(int index) => ActionsHelper.ReturnText(_byUploadedDate, index: index);

    public string ReturnValidationMessage() => ActionsHelper.ReturnText(_byValidationErrorMessage);

    public void SendKeysDrawingRenameTextField(string updatedDrawingName) => ActionsHelper.SendKeys(_byDrawingNameTextField, updatedDrawingName);

    public void UpdatePreviousVersionedDrawingName(string drawingName) => ActionsHelper.SendKeys(_byPreviousVersionedDrawingNameTextBox, drawingName + Keys.Enter);

    public void UpdateVersionedDrawingName(string drawingName)
    {
        ActionsHelper.Clear(_byVersionedDrawingNameTextBox);
        ActionsHelper.SendKeys(_byVersionedDrawingNameTextBox, drawingName + Keys.Tab);
    }

    public void UploadDrawing(string drawingFileName, FileExtension fileExtension)
    {
      WaitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);

      var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var s = Path.DirectorySeparatorChar;
      var drawingPath = $"{currentPath}{s}DrawingFiles{s}{drawingFileName}.{fileExtension.ToString().ToLower()}";

      UploadDrawingInputField.SendKeys(drawingPath);
    }

    public void UploadDrawings(IEnumerable<(string fileName, FileExtension fileExtension)> drawings)
    {
      WaitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);

      var paths = drawings.Select(drawing =>
      {
        var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
        var s = Path.DirectorySeparatorChar;
        var drawingPath = $"{currentPath}{s}DrawingFiles{s}{drawing.fileName}.{drawing.fileExtension.ToString().ToLower()}";
        return drawingPath;
      });
      var finalPath = string.Join("\n", paths);

      UploadDrawingInputField.SendKeys(finalPath);
    }

    public void UploadImage(IEnumerable<(string fileName, FileExtension fileExtension)> images)
    {

      var paths = images.Select(image =>
      {
        var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
        var s = Path.DirectorySeparatorChar;
        var imagePath = $"{currentPath}{s}Images{s}{image.fileName}.{image.fileExtension.ToString().ToLower()}";
        return imagePath;
      });
      var finalPath = string.Join("\n", paths);

      UploadImageInputField.SendKeys(finalPath);
    }

    public void UploadDrawingToDocumentManager(string drawingFileName, FileExtension fileExtension)
    {
      WaitHelper.WaitUntilUrlContains("attachments", Times.MINUTE);

      var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var s = Path.DirectorySeparatorChar;
      var drawingPath = $"{currentPath}{s}DrawingFiles{s}{drawingFileName}.{fileExtension.ToString().ToLower()}";

      UploadDrawingInputField.SendKeys(drawingPath);
    }

    public void WaitForAutomatedTakeoffCompleteIcon() => WaitHelper.WaitUntilElementIsVisible(_byAutomatedTakeoffCompleteIcon, 600000);

    public void WaitForDrawingNameToBeVisible(string drawingName)
    {
      var drawingNameCell = By.CssSelector($"[data-test-id=\"drawing-name-input\"]");
      // Changed the default time from one minute to two minutes to give the upload time to complete in case the system is running slower than normal
      WaitHelper.WaitUntilElementValueWithEqualTextIsClickable(drawingNameCell, drawingName, Times.TWO_MINUTES);
    }

    public void WaitForDrawingScaleTextToBeVisibleInRow(string scaleText, int rowIndex)
    {
      // Note: when scrolling in the drawing grid, data-test-row may have duplicate values (it only the index of the row in the current view).
      // This is not relevant for now, as we only load a maximum of 4 drawings and nevers scroll.
      var locator = By.CssSelector($"[data-test-id=\"drawing-card-{rowIndex}\"] [data-test-id=\"scale-name\"]");
      WaitHelper.WaitUntilTextIsPresentInElementLocated(locator, scaleText);
    }

    public void WaitForInvisibilityOfAiScaleDetectionSpinner() => WaitHelper.WaitUntilElementIsInvisible(_byAiScaleDetectionSpinner, 120000);

    public void WaitForVisibilityOfAddDrawingsButton() => WaitHelper.WaitUntilElementIsVisible(_byAddDrawingsButton);

    public void WaitForVisibilityOfAiScaleDetectionSpinner() => WaitHelper.WaitUntilElementIsVisible(_byAiScaleDetectionSpinner, 120000);
    public string ReturnPreviousVersionDrawingName() => ActionsHelper.ReturnAttributeValue(_byPreviousVersionDrawingName, "value");
    public string ReturnPreviousVersionDrawingVersion() => ActionsHelper.ReturnAttributeValue(_byPreviousVersionDrawingVersion, "value");
    public string ReturnPreviousVersionDrawingScale() => ActionsHelper.ReturnText(_byPreviousVersionDrawingScale);
    public string ReturnPreviousVersionDrawingUploadedDate() => ActionsHelper.ReturnText(_byPreviousVersionDrawingDate);
    public string ReturnSubDrawingName(int index) => ActionsHelper.ReturnAttributeValue(_byPreviousVersionSubDrawingName, "value", index);
    public string ReturnSubDrawingVersion(int index) => ActionsHelper.ReturnAttributeValue(_byPreviousVersionSubDrawingVersion, "value", index);
    public string ReturnDrawingScaleForPreviousVersion(int index) => ActionsHelper.ReturnText(_byPreviousVersionDrawingScale, index);
    public void ClickSubDrawingVersionNumber(int detailIndex) => ActionsHelper.DoubleClick(_byPreviousVersionSubDrawingVersion, index: detailIndex);
    public void SendKeysSubDrawingVersionNumber(string versionNumber) => ActionsHelper.SendKeys(_byPreviousVersionSubDrawingVersion, versionNumber + Keys.Enter);
    public void ClickDownloadDrawingWithOptionsButton() => ActionsHelper.Click(_byDownloadDrawingWithOptionsButton, 1);
    public void WaitForDownloadDrawingWithOptionsButton() => ActionsHelper.IsElementDisplayed(_byDownloadDrawingWithOptionsButton);

    /// <summary>
    /// Clicks dropdown to open it. Moves to (scrolls to) the option with the specified scale name and clicks it.
    /// It re-opens the dropdown and tries again if for any reason it closed itself after the initial click.
    /// </summary>
    public void SelectScaleByNameInNthDropdown(string scaleName, int dropdownIndex)
    {
      ClickDrawingScaleDropdownByIndex(dropdownIndex);

      // Constructing a selector that identifies the text is faster than getting all elements and each element's text.
      // With SauceLabs, reading the text is a network call for each element which can add up to seconds.
      var scaleLocator = By.XPath($"//*[@class='ng-option-label' and text()={EscapeXpathText(scaleName)}]");

      new WaitHelper(_webDriverManager).WaitUntil(driver =>
      {
        IWebElement option;
        try
        {
          option = driver.FindElement(scaleLocator);
        }
        catch (NoSuchElementException)
        {
          // There's a known issue that if the drawing grid updates itself then the dropdown will close. If we don't
          // find the option, we assume the dropdown is closed so we click again to open it.
          ClickDrawingScaleDropdownByIndex(dropdownIndex);
          return null;
        }

        var actions = new Actions(_webDriverManager.WebDriver);
        actions.Reset();
        actions.MoveToElement(option).Click(option).Perform();
        return option;
      });
    }

    private static string EscapeXpathText(string text)
    {
      if (text.Contains('\'') && text.Contains('"'))
      {
        // Xpath does not have a syntax for escaping apostrophes within text literals, so we have to break the string
        // into parts and re-concatenate them.
        //
        // For example:
        // input: 1/8" = 1'
        // output: concat('1/8\" = 1', \"'\", '')]
        var parts = text.Split('\'');
        return "concat('" + string.Join("', \"'\", '", parts) + "')";
      }

      // If it does not contain both, just wrap the text in the other type of quote to avoid concat.
      return text.Contains('\'') ? $"\"{text}\"" : $"'{text}'";
    }

    public void WaitForDrawingRowsToReachCount(int expectedCount)
    {
      var wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(300));
      wait.PollingInterval = TimeSpan.FromMilliseconds(500);
      wait.IgnoreExceptionTypes(typeof(StaleElementReferenceException));

      wait.Until(driver =>
      {
        var totalEl = driver.FindElement(By.CssSelector("#total-drawings div"));

        var text = totalEl.Text; // e.g. "15 Drawings"
        if (string.IsNullOrEmpty(text)) return false;

        var match = Regex.Match(text, @"(\d+) Drawings");
        if (!match.Success) return false;

        var actualCount = int.Parse(match.Groups[1].Value);
        return actualCount >= expectedCount;
      });
    }

    public void IsVisibleRunAutomatedTakeoffButton() => WaitHelper.WaitUntilElementIsClickable(_byRunAutomatedTakeoffButton);
    public void IsInvisibleRunAutomatedTakeoffButton() => WaitHelper.WaitUntilElementIsInvisible(_byRunAutomatedTakeoffButton);

    public void ClickTrimbleConnectButton() => ActionsHelper.Click(_byTrimbleConnectButton);

    public void ClickSyncDrawingsNameToTrimbleConnect() => ActionsHelper.Click(_bySyncDrawingsNameToTrimbleConnect);

    public void WaitForSyncDrawingsNameToTrimbleConnectButton() => WaitHelper.WaitUntilElementIsClickable(_bySyncDrawingsNameToTrimbleConnect);

    public void ClickPublishWithAnnotationsToTrimbleConnect() => ActionsHelper.Click(_byPublishWithAnnotationsToTrimbleConnect);

    public void WaitForPublishWithAnnotationsToTrimbleConnectButton() => WaitHelper.WaitUntilElementIsClickable(_byPublishWithAnnotationsToTrimbleConnect);

    public void ClickPublishButton() => ActionsHelper.Click(_byPublishButton);

    public void WaitForPublishButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byPublishButton);

    public void ClickUploadIndividualDrawingsToConnect() => ActionsHelper.Click(_byUploadIndividualDrawingsToConnect);

    public void WaitForUploadIndividualDrawingsClickable() => WaitHelper.WaitUntilElementIsClickable(_byUploadIndividualDrawingsToConnect);

    public void ClickDrawingCheckboxByindex(int index) => ActionsHelper.Click(_byDrawingCheckbox, index: index);

    public void WaitForDrawingSyncToasterText(string text) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byDrawingSyncToaster, text);

    public void ScrollScaleFlyoutToItem(string scaleName)
    {
      var scrollContainer = WebDriver.FindElement(By.CssSelector(".dx-scrollable-container[tabindex='0']"));

      var wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(10));
      wait.IgnoreExceptionTypes(typeof(NoSuchElementException), typeof(StaleElementReferenceException));

      wait.Until(driver =>
      {
        var match = driver.FindElements(_byScalesFlyout)
            .FirstOrDefault(el => scaleName.Equals(el.Text));

        if (match != null) return match;

        ((IJavaScriptExecutor)driver).ExecuteScript(
            "arguments[0].dispatchEvent(new WheelEvent('wheel', { deltaY: 500, bubbles: true }));", scrollContainer
        );

        return null;
      });
    }


  }
}
