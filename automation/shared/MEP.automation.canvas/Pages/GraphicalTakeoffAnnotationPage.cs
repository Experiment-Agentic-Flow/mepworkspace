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
    private By _annotationCanvas = By.ClassName("upper-canvas");
    private By _rectangleAnnotationButton = By.Id("canvasToolRectangle");
    private By _lengthAnnotationButton = By.Id("canvasToolLength");
    private By _autoCountAnnotationButton = By.Id("canvasToolAutoCount");
    private By _verticalLengthCommitButton = By.Id("commitButton");
    private By _byVerticalLengthTextField = By.Id("adderElevationInput");
    private By _byVerticalLengthTextFieldEditable = By.CssSelector(".dx-texteditor-input"); 
    private By _byCanvasToolManualCount = By.Id("canvasToolManualCount");
    private By _byRectangularWorkspaceButton = By.Id("canvasRectangleWorkspace");

    // IWebElement elements
    public IWebElement annotationCanvas => WebDriver.FindElement(_annotationCanvas);
    private IWebElement rectangleAnnotationButton => WebDriver.FindElement(_rectangleAnnotationButton);
    private IWebElement lengthAnnotationButton => WebDriver.FindElement(_lengthAnnotationButton);
    private IWebElement autoCountAnnotationButton => WebDriver.FindElement(_autoCountAnnotationButton);
    private IWebElement VerticalLengthCommitButton => WebDriver.FindElement(_verticalLengthCommitButton);
    private IWebElement VerticalLengthTextField => WebDriver.FindElement(_byVerticalLengthTextField);
    private IWebElement VerticalLengthTextFieldEditable => WebDriver.FindElement(_byVerticalLengthTextFieldEditable);
    private IWebElement ManualCountButton => WebDriver.FindElement(_byCanvasToolManualCount);
    private IWebElement RectangularWorkspaceButton => WebDriver.FindElement(_byRectangularWorkspaceButton);
  
    // Methods
    public void ClickAnnotationIconDrawToolbar(string annotationType)
    {
      switch (annotationType)
      {
        case "Rectangle":
          ActionsHelper.Click(rectangleAnnotationButton);
        break;

        case "UnlinkedLength":
          ActionsHelper.Click(lengthAnnotationButton);
        break;

        case "UnlinkedManualCount":
          ActionsHelper.Click(ManualCountButton);
          break;

        case "AutoCount":
          ActionsHelper.Click(autoCountAnnotationButton);
        break;

        case "RectangularWorkspace":
          ActionsHelper.Click(RectangularWorkspaceButton);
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
