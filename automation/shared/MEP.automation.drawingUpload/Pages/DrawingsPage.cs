using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;


namespace MEP.automation.drawingUpload.Pages
{
  public class DrawingsPage : BasePageModel
  {
    public DrawingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    //Elements
    private IWebElement UploadDrawingButton => WebDriver.FindElement(By.CssSelector("input[type=file]"));
    private IReadOnlyCollection<IWebElement> DrawingName => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IReadOnlyCollection<IWebElement> UploadedDate => WebDriver.FindElements(By.CssSelector("[data-test-field=\"createdDate\"]"));

    //Methods
    public bool IsUploadDrawingButtonDisplayed() => ActionsHelper.IsElementVisible(By.CssSelector("input[type=file]"), 10);
    public void UploadPdfDrawing(string drawing) => UploadDrawingButton.SendKeys($"C:\\Projects\\Honeycomb\\mepworkspace\\automation\\shared\\MEP.automation.drawingUpload\\DrawingFiles\\{drawing}" + ".pdf");
    public bool IsDrawingDisplayedAtIndex(int index) => ActionsHelper.IsElementVisible(By.CssSelector("[data-test-row=\"" + index + "\"]"), 60);
    public int ReturnCountOfAllDrawingsDisplayed() => ActionsHelper.ReturnCount(DrawingName, By.CssSelector("[data-test-field=\"name\"]"), 60);
    public string ReturnTextDrawingName(int index) => ActionsHelper.ReturnText(DrawingName.ElementAt(index), By.CssSelector("[data-test-field=\"name\"]"));
    public bool IsUploadedDateTextPresent(string text, int index) => ActionsHelper.IsElementTextPresent(UploadedDate.ElementAt(index), text);
    public string ReturnTextUploadedDate(int index) => ActionsHelper.ReturnText(UploadedDate.ElementAt(index), By.CssSelector("[data-test-field=\"createdDate\"]"));
  }

}

