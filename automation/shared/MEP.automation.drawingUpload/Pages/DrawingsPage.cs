using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using MEP.automation.core.Values;
using OpenQA.Selenium.Support.UI;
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
    //private IWebElement ScaleDropdown => WebDriver.FindElement(By.CssSelector("[aria-label=\"Select\"]")).FindElements(By.ClassName("dx-dropdowneditor-icon")).ElementAt(1);
    private IWebElement ScaleDropdown => WebDriver.FindElements(By.CssSelector("[aria-label=\"Select\"]")).ElementAt(1);
    private IWebElement ScaleOptions => WebDriver.FindElement(By.ClassName("dx-item.dx-list-item")); 

    public void UploadPdfDrawing(string drawing)
    {
      WaitHelper waitHelper = new WaitHelper(_webDriverManager);
      waitHelper.WaitUntilUrlContains("drawings", Times.MINUTE);
      var path = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var extractPath = Regex.Split(path,"app");
      var mainPath = extractPath[0].TrimEnd('\\');
      UploadDrawingInputField.SendKeys($"{mainPath}\\shared\\MEP.automation.drawingUpload\\DrawingFiles\\{drawing}" + ".pdf");
    }
    public bool IsDrawingDisplayedAtIndex(int index) => ActionsHelper.IsElementVisible(By.CssSelector("[data-test-row=\"" + index + "\"]"), Times.MINUTE);
    public int ReturnCountOfAllDrawingsDisplayed() => ActionsHelper.ReturnCount(DrawingName, By.CssSelector("[data-test-field=\"name\"]"), Times.MINUTE);
    public string ReturnTextDrawingName(int index) => ActionsHelper.ReturnText(DrawingName.ElementAt(index), By.CssSelector("[data-test-field=\"name\"]"));
    public bool IsUploadedDateTextPresent(string text, int index) => ActionsHelper.IsElementTextPresent(UploadedDate.ElementAt(index), text);
    public string ReturnTextUploadedDate(int index) => ActionsHelper.ReturnText(UploadedDate.ElementAt(index), By.CssSelector("[data-test-field=\"createdDate\"]"));
    public void ClickDrawingScaleByIndex() => ActionsHelper.Click(ScaleDropdown);
    public string ReturnTextAllDrawingsScales() => ActionsHelper.ReturnText(ScaleOptions, By.ClassName("dx-item.dx-list-item"));
  }
}

