using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasMeasurementSummaryPage : BasePageModel
  {
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public CanvasMeasurementSummaryPage(WebDriverManager WebDriverManager, WaitHelper waitHelper) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _waitHelper = waitHelper;
    }

    #region By Locators

    private By _byFindOnDrawing = By.XPath("//div[@class='dx-item-content dx-menu-item-content']/div[.='Find on drawing']");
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

    private By _byRow(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}']");

    private By _bySelectedRowByRowIndex(int rowIndex) => By.CssSelector($"tr.dx-data-row[aria-selected='true'][aria-rowindex='{rowIndex}']");

    private By _bySortCountColumn => By.CssSelector("[data-test-header='count']");

    private By _bySortLengthColumn => By.CssSelector("[data-test-header='length']");

    private By _bySortLinkedColumn => By.CssSelector("[data-test-header='isLinked']");

    private By _byUom(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='uom']");

    private By _byUserName(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='userName']");

    private By _byWorkspace(int rowIndex) => By.CssSelector($"div[data-test-row='{rowIndex}'][data-test-field='workspaceName']");

    private By _bySelectedRowByType(string type) => By.XPath($"//tr[contains(@class,'dx-data-row') and @aria-selected='true']" + $"[.//td[normalize-space()='{type}']]");

    private By _bySelectedRowByAnnotationDescription(string annotationDescription) => By.XPath($"//tr[contains(@class,'dx-data-row') and @aria-selected='true']" + $"[.//td[normalize-space()='{annotationDescription}']]");

    private By _byAnySelectedRow() => By.CssSelector("tr.dx-data-row[aria-selected='true']");

    #endregion By Locators

    #region Methods

    public void ClickFindOnDrawing() => ActionsHelper.Click(_byFindOnDrawing);

    public void ClickSortAscendingCountColumn() => ActionsHelper.Click(_bySortCountColumn);

    public void ClickSortAscendingLengthColumn() => ActionsHelper.Click(_bySortLengthColumn);

    public void ClickSortAscendingLinkedAnnotationColumn() => ActionsHelper.Click(_bySortLinkedColumn);

    public IWebElement GetRowByIndex(int rowIndex)
    {
      return _waitHelper.WaitUntilElementIsVisible(_byRow(rowIndex));
    }

    public void IsInAppMeasurementSummaryVisible() => ActionsHelper.IsElementVisible(_byFirstRow);

    public bool IsRowSelected(int rowIndex)
    {
      try
      {
        WaitHelper.WaitUntilElementExists(_bySelectedRowByRowIndex(rowIndex));
        return true;
      }
      catch (Exception)
      {
        return false;
      }
    }

    public void MoveToRowByIndex(int rowIndex) => ActionsHelper.MoveToElement(_byRow(rowIndex));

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

    public string ReturnUserNameValue(int rowIndex) => ActionsHelper.ReturnAttributeValue(_byUserName(rowIndex), "title");

    public string ReturnWorkspaceValue(int rowIndex) => ActionsHelper.ReturnText(_byWorkspace(rowIndex));
    public bool WaitForLayerField(int rowIndex) => ActionsHelper.IsElementVisible(_byLayerText(rowIndex));

    public bool IsRowSelectedWithAnnotationDescription(string annotationDescription)
    {
      try
      {
        WaitHelper.WaitUntilElementExists(_bySelectedRowByAnnotationDescription(annotationDescription));
        return true;
      }
      catch (Exception)
      {
        return false;
      }
    }

    public bool IsRowSelectedWithType(string type)
    {
      try
      {
        WaitHelper.WaitUntilElementExists(_bySelectedRowByType(type));
        return true;
      }
      catch (Exception)
      {
        return false;
      }
    }

    public bool IsAnyRowSelected()
    {
      try
      {
        WaitHelper.WaitUntilElementExists(_byAnySelectedRow());
        return true;
      }
      catch (Exception)
      {
        return false;
      }
    }

    #endregion Methods
  }
}
