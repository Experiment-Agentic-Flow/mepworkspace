using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasMeasurementSummaryPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasMeasurementSummaryPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byFirstRow = By.CssSelector("div[data-test-row='0']");

    private By _byAnnotationDescriptionText(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='annotationDescription']");

    private By _byAnnotationType(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='type']");

    private By _byAreaText(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='area']");

    private By _byCountText(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='count']");

    private By _byDrawingName(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='drawingName']");

    private By _byIsLinked(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='isLinked']");

    private By _byItemDescriptionText(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='itemDescription']");

    private By _byLayerText(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='layerId']");

    private By _byLengthText(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='length']");

    private By _byUom(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='uom']");

    private By _byUserName(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='userName']");

    #endregion By Locators

    #region Methods

    public void IsInAppMeasurementSummaryVisible() => ActionsHelper.IsElementVisible(_byFirstRow);

    public string ReturnAnnotationDescriptionValue(int rowIndex) => ActionsHelper.ReturnAttributeValue(_byAnnotationDescriptionText(rowIndex), "title");

    public string ReturnAnnotationTypeValue(int rowIndex) => ActionsHelper.ReturnText(_byAnnotationType(rowIndex));

    public string ReturnAreaValue(int rowIndex) => ActionsHelper.ReturnText(_byAreaText(rowIndex));

    public string ReturnCountValue(int rowIndex) => ActionsHelper.ReturnText(_byCountText(rowIndex));

    public string ReturnDrawingNameValue(int rowIndex) => ActionsHelper.ReturnText(_byDrawingName(rowIndex));

    public string ReturnIsLinkedValue(int rowIndex) => ActionsHelper.ReturnText(_byIsLinked(rowIndex));

    public string ReturnItemDescriptionValue(int rowIndex) => ActionsHelper.ReturnText(_byItemDescriptionText(rowIndex));

    public string ReturnLayerValue(int rowIndex) => ActionsHelper.ReturnText(_byLayerText(rowIndex));

    public string ReturnLengthValue(int rowIndex) => ActionsHelper.ReturnText(_byLengthText(rowIndex));

    public string ReturnUomValue(int rowIndex) => ActionsHelper.ReturnText(_byUom(rowIndex));

    public string ReturnUserNameValue(int rowIndex) => ActionsHelper.ReturnText(_byUserName(rowIndex));

    #endregion Methods
  }
}
