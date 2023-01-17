using MEP.automation.core.Helpers;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using MEP.automation.core.Values;
using System.IO;
using System.Reflection;
using System.Text.RegularExpressions;

namespace MEP.automation.drawingUpload.Pages
{
  public class DrawingsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public DrawingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager =  WebDriverManager;
    }

    // By Elements
    private By _byAssignedDrawingScale = By.CssSelector("[data-test-field=\"scaleId\"]");
    private By _byDownloadDrawingsButton = By.Id("downloadDrawingsMenuButton");
    private By _byDrawingName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byScaleDropdown = By.CssSelector("[aria-label=\"Select\"]");
    public  By _byScaleOptions = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byScalesCombobox = By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]");
    private By _byScalesFlyout = By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-menu-item-content\"]"); 
    private By _bySelectAllDrawingsCheckBox = By.CssSelector("[class=\"dx-checkbox-icon\"]");
    private By _bySetMultipleDrawingScaleButton = By.Id("setScaleOnDrawingsMenuButtonContainer");
    private By _bySetScaleButtonDisabled = By.CssSelector("[class=\"ticons-scale btn-disabled\"]");
    private By _byUploadDrawingInputField = By.CssSelector("input[type=file]");
    private By _byUploadedDate = By.CssSelector("[data-test-field=\"createdDate\"]");
    private By _byNonActivatedScalesComboBox = By.CssSelector("[data-test-row='0'][title='No Scale Selected']");

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> AssignedDrawingScale => WebDriver.FindElements(_byAssignedDrawingScale);
    private IReadOnlyCollection<IWebElement> DrawingName => WebDriver.FindElements(_byDrawingName);
    private IReadOnlyCollection<IWebElement> ScalesCombobox => WebDriver.FindElements(_byScalesCombobox);
    private IReadOnlyCollection<IWebElement> ScalesFlyout => WebDriver.FindElements(_byScalesFlyout);
    private IReadOnlyCollection<IWebElement> ScaleDropdown => WebDriver.FindElements(_byScaleDropdown);
    private IReadOnlyCollection<IWebElement> UploadedDate => WebDriver.FindElements(_byUploadedDate);

    // IWebElement elements
    private IWebElement DownloadDrawingsButton => WebDriver.FindElement(_byDownloadDrawingsButton);
    private IWebElement SelectAllDrawingsCheckBox => WebDriver.FindElements(_bySelectAllDrawingsCheckBox).ElementAt(0);
    private IWebElement SetMultipleDrawingScaleButton => WebDriver.FindElement(_bySetMultipleDrawingScaleButton);
    private IWebElement SetScaleButtonDisabled => WebDriver.FindElement(_bySetScaleButtonDisabled);
    private IWebElement UploadDrawingInputField => WebDriver.FindElement(_byUploadDrawingInputField);
    private IWebElement NonActivatedScalesComboBox => WebDriver.FindElement(_byNonActivatedScalesComboBox);

    //IList<IWebElement> elements
    public IList<IWebElement> ScaleOptions => WebDriver.FindElements(_byScaleOptions).ToList();

    //Methods
    public void UploadPdfDrawing(string drawing)
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      var path = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var extractPath = Regex.Split(path, "app");
      var s = Path.DirectorySeparatorChar;
      var mainPath = extractPath[0].TrimEnd(s);
      UploadDrawingInputField.SendKeys($"{mainPath}{s}shared{s}MEP.automation.drawingUpload{s}DrawingFiles{s}{drawing}" + ".pdf");
    }
    public void ClickSpecificScaleInDropdown(string drawingScale) => ActionsHelper.ClickOnMatchingText(ScalesCombobox.Last(), drawingScale, ScalesCombobox);
    public void WaitForAllDrawingToBeVisible(int index) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-row=\"" + index + "\"]"));    
    public int ReturnCountOfAllDrawingsDisplayed() => ActionsHelper.ReturnCount(DrawingName, _byDrawingName);
    public string ReturnTextDrawingName(int index) => ActionsHelper.ReturnText(DrawingName.ElementAt(index), _byDrawingName);
    public void WaitForUploadedDateTextToBePresent(int pages, string text) => WaitHelper.WaitUntilElementIsVisible(By.CssSelector("div[data-test-row=\"" + pages + "\"][title='" + text + "']"));   
    public string ReturnTextUploadedDate(int index) => ActionsHelper.ReturnText(UploadedDate.ElementAt(index), _byUploadedDate);
    public void ClickDrawingScaleDropdownByIndex(int index) => ActionsHelper.Click(ScaleDropdown.ElementAt(index));
    public int ReturnCountOfAllDrawingScaleOptions() => ActionsHelper.ReturnCount(ScaleOptions, _byScaleOptions);
    public string ReturnTextAllDrawingsScales(int index) => ActionsHelper.ReturnText(ScaleOptions.ElementAt(index), _byScaleOptions);
    public bool IsScaleComboBoxPresent() => ActionsHelper.IsElementVisible(_byScalesCombobox);
    public void ClickSelectAllDrawingsCheckBox() => ActionsHelper.Click(SelectAllDrawingsCheckBox);
    public void ClickSetMultipleDrawingScaleButton() => ActionsHelper.Click(SetMultipleDrawingScaleButton);
    public void MoveToFlyoutScaleByIndex(int index) => ActionsHelper.MoveToElement(ScalesFlyout.ElementAt(index), _byScalesFlyout);
    public void ClickFlyoutScaleByIndex(int index) => ActionsHelper.Click(ScalesFlyout.ElementAt(index));
    public string ReturnTextAssignedDrawingScale(int index) => AssignedDrawingScale.ElementAt(index).Text;
    public bool IsSetScaleButtonDisabledVisible() => ActionsHelper.IsElementVisible(_bySetScaleButtonDisabled);
    public void ClickNonActivatedScalesComboBox() => ActionsHelper.Click(NonActivatedScalesComboBox);
    public void MoveToScaleDropdown() => ActionsHelper.MoveToElement(ScalesCombobox.Last(), _byScalesCombobox);
    public void ClickDownloadDrawingsButton() => ActionsHelper.Click(DownloadDrawingsButton);
  }
}

