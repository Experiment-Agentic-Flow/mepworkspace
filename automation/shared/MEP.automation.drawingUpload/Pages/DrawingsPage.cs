using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using OpenQA.Selenium.Support.UI;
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

    //Elements
    private IWebElement UploadDrawingInputField => WebDriver.FindElement(By.CssSelector("input[type=file]"));
    private IReadOnlyCollection<IWebElement> DrawingName => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IReadOnlyCollection<IWebElement> UploadedDate => WebDriver.FindElements(By.CssSelector("[data-test-field=\"createdDate\"]"));
    //private IWebElement ScaleDropdown => WebDriver.FindElements(By.CssSelector("[aria-label=\"Select\"]")).ElementAt(1);
    private IReadOnlyCollection<IWebElement> ScaleDropdown => WebDriver.FindElements(By.CssSelector("[aria-label=\"Select\"]"));
    public IList<IWebElement> ScaleOptions => WebDriver.FindElements(By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]")).ToList();
    private IReadOnlyCollection<IWebElement> ScalesCombobox => WebDriver.FindElements(By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]"));
    private IWebElement AssignedDrawingScale => WebDriver.FindElement(By.CssSelector("[aria-selected=\"true\"]"));
    private IWebElement SelectAllDrawingsCheckBox => WebDriver.FindElements(By.CssSelector("[class=\"dx-checkbox-icon\"]")).ElementAt(0); 
    private IWebElement SetMultipleDrawingScaleButton => WebDriver.FindElement(By.Id("setScaleOnDrawingsMenuButtonContainer")); 
    private IReadOnlyCollection<IWebElement> ScalesFlyout => WebDriver.FindElements(By.CssSelector("[class=\"dx-template-wrapper dx-item-content dx-menu-item-content\"]"));

    //Methods
    public void UploadPdfDrawing(string drawing)
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      var path = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var extractPath = Regex.Split(path, "app");
      var mainPath = extractPath[0].TrimEnd('\\');
      UploadDrawingInputField.SendKeys($"{mainPath}\\shared\\MEP.automation.drawingUpload\\DrawingFiles\\{drawing}" + ".pdf");
    }
    public void SelectScale(int index, string drawingScale)
    {
      ClickDrawingScaleByIndex(index);
      ActionsHelper.ClickSpecificRecord(ScalesCombobox, drawingScale, Times.MINUTE);
    }
    public bool IsDrawingDisplayedAtIndex(int index) => ActionsHelper.IsElementVisible(By.CssSelector("[data-test-row=\"" + index + "\"]"), Times.MINUTE);
    public int ReturnCountOfAllDrawingsDisplayed() => ActionsHelper.ReturnCount(DrawingName, By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
    public string ReturnTextDrawingName(int index) => ActionsHelper.ReturnText(DrawingName.ElementAt(index), By.CssSelector("[data-test-field=\"name\"]"));
    public bool IsUploadedDateTextPresent(string text, int index) => ActionsHelper.IsElementTextPresent(UploadedDate.ElementAt(index), text);
    public string ReturnTextUploadedDate(int index) => ActionsHelper.ReturnText(UploadedDate.ElementAt(index), By.CssSelector("[data-test-field=\"createdDate\"]"));
    public void ClickDrawingScaleByIndex(int index) => ActionsHelper.Click(ScaleDropdown.ElementAt(index));
    public int ReturnCountOfAllDrawingScaleOptions() => ActionsHelper.ReturnCount(ScaleOptions, (By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]")), Times.MINUTE);
    public string ReturnTextAllDrawingsScales(int index) => ActionsHelper.ReturnText(ScaleOptions.ElementAt(index), (By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]")), Times.MINUTE);
    public bool IsScaleComboBoxPresent() => ActionsHelper.IsElementVisible(By.CssSelector("[class=\"dx-item-content dx-list-item-content\"]"));
    public string ReturnTextAssignedDrawingScale() => ActionsHelper.ReturnText(AssignedDrawingScale, By.CssSelector("[aria-selected=\"true\"]"));
    public void ClickSelectAllDrawingsCheckBox() => ActionsHelper.Click(SelectAllDrawingsCheckBox);
    public void ClickSetMultipleDrawingScaleButton() => ActionsHelper.Click(SetMultipleDrawingScaleButton);
    public void ClickFlyoutScale(string drawingScale) => ActionsHelper.ClickSpecificRecord(ScalesFlyout, drawingScale, Times.MINUTE);
  }
}

