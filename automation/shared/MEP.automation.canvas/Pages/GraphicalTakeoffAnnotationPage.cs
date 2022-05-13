using MEP.automation.core;
using MEP.automation.core.Pages;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Text;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class GraphicalTakeoffAnnotationPage : BasePageModel
  {

    private WebDriverManager _webDriverManager;

    public GraphicalTakeoffAnnotationPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }
    //Elements
    public IWebElement AnnotationCanvas => WebDriver.FindElement(By.ClassName("upper-canvas"));
    private IWebElement RectangleAnnotationButton => WebDriver.FindElement(By.Id("canvasToolRectangle"));
    private IWebElement LengthAnnotationButton => WebDriver.FindElement(By.Id("canvasToolLength"));


    //Methods
    public void ClickAnnotationIconDrawToolbar(string annotationType)
    {
      switch (annotationType)
      {
        case "rectangle":
          ActionsHelper.Click(RectangleAnnotationButton);
        break;

        case "length":
          ActionsHelper.Click(LengthAnnotationButton);
        break;

        default:
          Console.WriteLine("Annotation Type is invalid !!!" + annotationType);
        break;
      }
      
    }
  }
}
