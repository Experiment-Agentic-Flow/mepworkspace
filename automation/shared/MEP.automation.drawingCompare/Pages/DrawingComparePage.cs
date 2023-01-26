using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.drawingCompare.Pages
{
    public class DrawingComparePage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public DrawingComparePage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    // By Elements
    private By _byCanvasDrawingCompareButton = By.Id("canvasDrawingCompare");
    private By _byCompareToDrawingList = By.CssSelector("[class=\"dx-row dx-data-row dx-row-lines\"]");
    private By _byCopyAllAnnotationsButton = By.Id("copyAllAnnotationsButton");
    private By _byDrawingScaleDiffersOkButton = By.Id("okButton");
    private By _byDrawingCompareSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byManualAlignmentButton = By.CssSelector("[class=\"t-button secondary-color manual-align-button\"]");
    private By _byManualAlignmentNextButton = By.CssSelector("[class=\"t-button primary-button\"]");
    private By _byModalCompareDrawingButton = By.Id("compareDrawingButton");
    

    // IWebElement elements
    private IWebElement CanvasDrawingCompareButton => WebDriver.FindElement(_byCanvasDrawingCompareButton);
    private IWebElement CopyAllAnnotationsButton => WebDriver.FindElement(_byCopyAllAnnotationsButton);
    private IWebElement DrawingScaleDiffersOkButton => WebDriver.FindElement(_byDrawingScaleDiffersOkButton);
    private IWebElement DrawingCompareSpinner => WebDriver.FindElement(_byDrawingCompareSpinner);
    private IWebElement ManualAlignmentButton => WebDriver.FindElement(_byManualAlignmentButton);
    private IWebElement ManualAlignmentNextButton => WebDriver.FindElement(_byManualAlignmentNextButton);
    private IWebElement ModalCompareDrawingButton => WebDriver.FindElement(_byModalCompareDrawingButton);
   
    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> CompareToDrawingList => WebDriver.FindElements(_byCompareToDrawingList);

    // Methods
    public void ClickCanvasDrawingCompareButton() => ActionsHelper.Click(_byCanvasDrawingCompareButton);
    public void ClickCompareToDrawingByIndex(int index) => ActionsHelper.Click(CompareToDrawingList.ElementAt(index));
    public void ClickCopyAllAnnotationsButton() => ActionsHelper.Click(_byCopyAllAnnotationsButton);
    public void ClickDrawingScaleDiffersOkButton() => ActionsHelper.Click(_byDrawingScaleDiffersOkButton);
    public void ClickManualAlignmentButton() => ActionsHelper.Click(_byManualAlignmentButton);
    public void ClickManualAlignmentNextButton() => ActionsHelper.Click(_byManualAlignmentNextButton);
    public void ClickModalCompareDrawingButton() => ActionsHelper.Click(_byModalCompareDrawingButton);
    public void WaitForInvisibilityOfDrawingCompareSpinner() => WaitHelper.WaitUntilElementIsInvisible(_byDrawingCompareSpinner);
    public void WaitForVisibilityOfDrawingCompareSpinner() => WaitHelper.WaitUntilElementIsVisible(_byDrawingCompareSpinner);
  }
}
