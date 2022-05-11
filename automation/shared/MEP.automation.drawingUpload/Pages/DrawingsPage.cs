using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using OpenQA.Selenium.Support.UI;
using MEP.automation.core.Values;

namespace MEP.automation.drawingUpload.Pages
{
  public class DrawingsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public DrawingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager =  WebDriverManager;
    }

    //Elements
    private IWebElement UploadDrawingInputField => WebDriver.FindElement(By.CssSelector("input[type=file]"));
    private IReadOnlyCollection<IWebElement> DrawingName => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IReadOnlyCollection<IWebElement> UploadedDate => WebDriver.FindElements(By.CssSelector("[data-test-field=\"createdDate\"]"));
    private IReadOnlyCollection<IWebElement> ScaleDropdown => WebDriver.FindElements(By.CssSelector("[aria-label=\"Select\"]"));
    public IList<IWebElement> ScaleOptions => WebDriver.FindElements(By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]")).ToList();
    private IReadOnlyCollection<IWebElement> ScalesCombobox => WebDriver.FindElements(By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]"));
    private IWebElement SelectAllDrawingsCheckBox => WebDriver.FindElements(By.CssSelector("[class=\"dx-checkbox-icon\"]")).ElementAt(0); 
    private IWebElement SetMultipleDrawingScaleButton => WebDriver.FindElement(By.Id("setScaleOnDrawingsMenuButtonContainer")); 
    private IReadOnlyCollection<IWebElement> ScalesFlyout => WebDriver.FindElements(By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-menu-item-content\"]"));
    private IReadOnlyCollection<IWebElement> AssignedDrawingScale => WebDriver.FindElements(_byAssignedDrawingScale);
    By _byAssignedDrawingScale = (By.CssSelector("[aria-selected=\"true\"]"));
    private IWebElement SetScaleButtonDisabled => WebDriver.FindElement(_bySetScaleButtonDisabled);
    By _bySetScaleButtonDisabled = (By.CssSelector("[class=\"ticons-scale btn-disabled\"]")); 

    //Methods
    public void UploadPdfDrawing(string drawing)
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      UploadDrawingInputField.SendKeys($"C:\\Projects\\Honeycomb\\mepworkspace\\automation\\shared\\MEP.automation.drawingUpload\\DrawingFiles\\{drawing}" + ".pdf");
    }
    public void SelectScale(int index, string drawingScale)
    {
      ClickDrawingScaleByIndex(index);
      ActionsHelper.ClickSpecificRecord(ScalesCombobox, drawingScale, Times.MINUTE);
    }
    public void IsDrawingDisplayedAtIndex(int index) => ActionsHelper.IsElementVisible(By.CssSelector("[data-test-row=\"" + index + "\"]"), Times.MINUTE);
    public int ReturnCountOfAllDrawingsDisplayed() => ActionsHelper.ReturnCount(DrawingName, By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
    public string ReturnTextDrawingName(int index) => ActionsHelper.ReturnText(DrawingName.ElementAt(index), By.CssSelector("[data-test-field=\"name\"]"));
    public bool IsUploadedDateTextPresent(string text, int index) => ActionsHelper.IsElementTextPresent(UploadedDate.ElementAt(index), text , Times.MINUTE);
    public string ReturnTextUploadedDate(int index) => ActionsHelper.ReturnText(UploadedDate.ElementAt(index), By.CssSelector("[data-test-field=\"createdDate\"]"));
    public void ClickDrawingScaleByIndex(int index) => ActionsHelper.Click(ScaleDropdown.ElementAt(index));
    public int ReturnCountOfAllDrawingScaleOptions() => ActionsHelper.ReturnCount(ScaleOptions, (By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]")), Times.MINUTE);
    public string ReturnTextAllDrawingsScales(int index) => ActionsHelper.ReturnText(ScaleOptions.ElementAt(index), (By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]")), Times.MINUTE);
    public bool IsScaleComboBoxPresent() => ActionsHelper.IsElementVisible(By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]"), Times.MINUTE);
    public void ClickSelectAllDrawingsCheckBox() => ActionsHelper.Click(SelectAllDrawingsCheckBox);
    public void ClickSetMultipleDrawingScaleButton() => ActionsHelper.Click(SetMultipleDrawingScaleButton);
    public void ClickFlyoutScale(string drawingScale) => ActionsHelper.ClickSpecificRecord(ScalesFlyout, drawingScale, Times.MINUTE);
    public string ReturnTextAssignedDrawingScale(int index) => AssignedDrawingScale.ElementAt(index).Text;
    public bool IsSetScaleButtonDisabledVisible() => ActionsHelper.IsElementVisible(_bySetScaleButtonDisabled, Times.MINUTE);
  }
}

