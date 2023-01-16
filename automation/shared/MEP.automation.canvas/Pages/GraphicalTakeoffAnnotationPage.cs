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
    private By _byAreaAnnotationButton = By.Id("canvasToolArea");
    private By _byArrowAnnotationButton = By.Id("canvasToolArrow");
    private By _byAutoCountAnnotationButton = By.Id("canvasToolAutoCount");
    private By _byCanvasToolManualCount = By.Id("canvasToolManualCount");
    private By _byDimensionToolButton = By.Id("canvasToolDimensionLine");
    private By _byDownloadActiveDrawing = By.Id("canvasDownloadActiveDrawing");
    private By _byLengthAnnotationButton = By.Id("canvasToolLength");
    private By _byPolarModeButton = By.Id("canvasToolPolar");
    private By _byPolygonAnnotationButton = By.Id("canvasToolPolygon");
    private By _byPolygonWorkspaceAnnotationButton = By.Id("canvasPolygonWorkspace");
    private By _byVerticalLengthCommitButton = By.Id("commitButton");
    private By _byRectangleAnnotationButton = By.Id("canvasToolRectangle");
    private By _byRectangularWorkspaceButton = By.Id("canvasRectangleWorkspace");
    private By _byVerticalLengthTextField = By.Id("adderElevationInput");
    private By _byVerticalLengthTextFieldEditable = By.CssSelector(".dx-texteditor-input");


    // IWebElement elements
    public IWebElement AnnotationCanvas => WebDriver.FindElement(_byAnnotationCanvas);
    public IWebElement AreaAnnotationButton => WebDriver.FindElement(_byAreaAnnotationButton);
    public IWebElement ArrowAnnotationButton => WebDriver.FindElement(_byArrowAnnotationButton);
    private IWebElement AutoCountAnnotationButton => WebDriver.FindElement(_byAutoCountAnnotationButton);
    private IWebElement DownloadActiveDrawingButton => WebDriver.FindElement(_byDownloadActiveDrawing);
    private IWebElement DimensionAnnotationButton => WebDriver.FindElement(_byDimensionToolButton);
    private IWebElement LengthAnnotationButton => WebDriver.FindElement(_byLengthAnnotationButton);
    private IWebElement ManualCountButton => WebDriver.FindElement(_byCanvasToolManualCount);
    private IWebElement PolarModeButton => WebDriver.FindElement(_byPolarModeButton);
    private IWebElement PolygonAnnotationButton => WebDriver.FindElement(_byPolygonAnnotationButton);
    private IWebElement PolygonWorkspaceAnnotationButton => WebDriver.FindElement(_byPolygonWorkspaceAnnotationButton);
    private IWebElement RectangleAnnotationButton => WebDriver.FindElement(_byRectangleAnnotationButton);
    private IWebElement RectangularWorkspaceButton => WebDriver.FindElement(_byRectangularWorkspaceButton);
    private IWebElement VerticalLengthCommitButton => WebDriver.FindElement(_byVerticalLengthCommitButton);
    private IWebElement VerticalLengthTextField => WebDriver.FindElement(_byVerticalLengthTextField);
    private IWebElement VerticalLengthTextFieldEditable => WebDriver.FindElement(_byVerticalLengthTextFieldEditable);

    // Methods
    public void ClickAnnotationIconDrawToolbar(string annotationType)
    {
      switch (annotationType)
      {
        case "Arrow":
          ActionsHelper.Click(ArrowAnnotationButton);
          break;

        case "AutoCount":
          ActionsHelper.Click(AutoCountAnnotationButton);
          break;

        case "Dimension":
          ActionsHelper.Click(DimensionAnnotationButton);
          break;

        case "Polygon":
          ActionsHelper.Click(PolygonAnnotationButton);
          break;

        case "PolygonWorkspace":
          ActionsHelper.Click(PolygonWorkspaceAnnotationButton);
          break;

        case "Rectangle":
          ActionsHelper.Click(RectangleAnnotationButton);
          break;

        case "RectangularWorkspace":
          ActionsHelper.Click(RectangularWorkspaceButton);
          break;

        case "UnlinkedArea":
          ActionsHelper.Click(AreaAnnotationButton);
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

    public void ClickAnnotationDrawTool(string annotationTool)
    {
      switch (annotationTool)
      {
        case "Polar":
          ActionsHelper.Click(PolarModeButton);
          break;
        default:
          Console.WriteLine("Annotation Tool is invalid !!!" + annotationTool);
          break;
      }
    }

    public void ClickVerticalLengthCommitButton() => ActionsHelper.Click(VerticalLengthCommitButton);
    public void ClickVerticalLengthTextField() => ActionsHelper.Click(VerticalLengthTextField);
    public void SendKeysVerticalLengthTextField(string verticalLengthValue) => ActionsHelper.SendKeys(VerticalLengthTextFieldEditable, verticalLengthValue);
    public void ClickDrawingDownloadButton() => ActionsHelper.Click(DownloadActiveDrawingButton);
  }
}
