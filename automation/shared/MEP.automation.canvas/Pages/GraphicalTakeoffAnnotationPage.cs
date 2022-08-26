using MEP.automation.core;
using MEP.automation.core.Pages;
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

    // IWebElement elements
    public IWebElement annotationCanvas => WebDriver.FindElement(_annotationCanvas);
    private IWebElement rectangleAnnotationButton => WebDriver.FindElement(_rectangleAnnotationButton);
    private IWebElement lengthAnnotationButton => WebDriver.FindElement(_lengthAnnotationButton);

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

        case "AutoCount":
          ActionsHelper.Click(autoCountAnnotationButton);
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
