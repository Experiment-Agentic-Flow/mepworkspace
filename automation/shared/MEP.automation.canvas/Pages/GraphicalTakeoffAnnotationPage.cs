using MEP.automation.core;
using OpenQA.Selenium;
using System;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public GraphicalTakeoffAnnotationPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _byAnnotationCanvas = By.ClassName("upper-canvas");
    private By _byAutoCountAnnotationButton = By.Id("canvasToolAutoCount");
    private By _byCanvasToolManualCount = By.Id("canvasToolManualCount");
    private By _byLengthAnnotationButton = By.Id("canvasToolLength");
    private By _byVerticalLengthCommitButton = By.Id("commitButton");
    private By _byVerticalLengthTextField = By.Id("adderElevationInput");
    private By _byVerticalLengthTextFieldEditable = By.CssSelector(".dx-texteditor-input");
    private By _byRectangleAnnotationButton = By.Id("canvasToolRectangle");
    private By _byRectangularWorkspaceButton = By.Id("canvasRectangleWorkspace");

    // IWebElement elements
    public IWebElement AnnotationCanvas => WebDriver.FindElement(_byAnnotationCanvas);
    private IWebElement AutoCountAnnotationButton => WebDriver.FindElement(_byAutoCountAnnotationButton);
    private IWebElement LengthAnnotationButton => WebDriver.FindElement(_byLengthAnnotationButton);
    private IWebElement RectangleAnnotationButton => WebDriver.FindElement(_byRectangleAnnotationButton);
    private IWebElement RectangularWorkspaceButton => WebDriver.FindElement(_byRectangularWorkspaceButton);
    private IWebElement VerticalLengthCommitButton => WebDriver.FindElement(_byVerticalLengthCommitButton);
    private IWebElement VerticalLengthTextField => WebDriver.FindElement(_byVerticalLengthTextField);
    private IWebElement VerticalLengthTextFieldEditable => WebDriver.FindElement(_byVerticalLengthTextFieldEditable);
    private IWebElement ManualCountButton => WebDriver.FindElement(_byCanvasToolManualCount);
    
    // Methods
    public void ClickAnnotationIconDrawToolbar(string annotationType)
    {
      switch (annotationType)
      {
        case "AutoCount":
          ActionsHelper.Click(AutoCountAnnotationButton);
          break;

        case "Rectangle":
          ActionsHelper.Click(RectangleAnnotationButton);
          break;

        case "RectangularWorkspace":
          ActionsHelper.Click(RectangularWorkspaceButton);
          break;

        case "UnlinkedLength":
          ActionsHelper.Click(LengthAnnotationButton);
        break;

        case "UnlinkedManualCount":
          ActionsHelper.Click(ManualCountButton);
          break;

        default:
          Console.WriteLine("Annotation Type is invalid !!!" + annotationType);
        break;
      }
    }

    public void ClickVerticalLengthCommitButton() => ActionsHelper.Click(VerticalLengthCommitButton);
    public void ClickVerticalLengthTextField() => ActionsHelper.Click(VerticalLengthTextField);
    public void SendKeysVerticalLengthTextField(string verticalLengthValue) => ActionsHelper.SendKeys(VerticalLengthTextFieldEditable, verticalLengthValue);
  }
}
