using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class GraphicalTakeOffPage : BasePageModel
  {
    private int[] xyCoordsToScrollLeft = { 0, 0, 0, -450 };
    private int[] xyCoordsToScrollDown = { 0, 0, 0, 450 };
    public GraphicalTakeOffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _CancelDeleteAnnotation = By.Id("modalCancel");
    private By _byCommitContextMenu = By.Id("commitRunMenuItem");
    private By _byCombineWindowsButton = By.Id("btnCombinePrimaryDwg");
    private By _byDeleteAnnotation = By.Id("modalSubmit");
    private By _byDeleteTakeoffItemDialog = By.Id("deleteTakeoffItemDialog");
    private By _bySeparateWindowsButton = By.Id("btnSplitPrimaryDwg");
    private By _byDrawingsDropdown = By.CssSelector("#drawing-tabs-container .drawing-tab-container");
    private By _byDrawingsCombobox = By.CssSelector(".drawing-option-namescale .drawing-option-name");
    private By _bySplitGutterIcon = By.CssSelector("#graphicalTakeoffContainer .as-split-gutter-icon");
    private By _bySplitGutterIcon2 = By.XPath("(//div[@class='as-split-gutter-icon'])[1]");


    #endregion By locators

    #region methods

    public void ClickCancelDeleteAnnotation() => ActionsHelper.Click(_CancelDeleteAnnotation);

    public void ClickCommitContextMenu() => ActionsHelper.Click(_byCommitContextMenu);

    public void ClickCombineWindowsButton() => ActionsHelper.Click(_byCombineWindowsButton);

    public void ClickDeleteAnnotation()
    {
      ActionsHelper.MoveToElement(_byDeleteAnnotation);
      ActionsHelper.Click(_byDeleteAnnotation);
    }

    public void ClickSeparateWindowsButton() => ActionsHelper.Click(_bySeparateWindowsButton);

    public bool IsCancelDeleteAnnotationButtonEnabled() => ActionsHelper.IsElementEnabled(_CancelDeleteAnnotation);

    public bool IsDeleteAnnotationButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteAnnotation);

    public void WaitForDeleteAnnotationButtonToBeVisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsVisible(_byDeleteAnnotation, maxWaitMs);

    public void WaitForDeleteAnnotationDialogToBeVisible(double maxWaitMs = Times.MINUTE) => WaitHelper.WaitUntilElementIsVisible(_byDeleteTakeoffItemDialog, maxWaitMs);

    public void WaitForDeleteAnnotationDialogToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byDeleteTakeoffItemDialog, Times.FIVE_SECONDS);

    public void ClickSelectDrawingsDropdown() => ActionsHelper.Click(_byDrawingsDropdown);

    public void SelectDrawings(string drawingName)
    {
      ClickSelectDrawingsDropdown();
      ActionsHelper.ClickOnListOfElements(_byDrawingsCombobox, drawingName);
    }

    public void MoveSplitGutterIcon()
    {
      ActionsHelper.MoveScrollbar(_bySplitGutterIcon, xyCoordsToScrollLeft);
    }

    public void MoveSplitGutterIconDown()
    {
      ActionsHelper.MoveScrollbar(_bySplitGutterIcon, xyCoordsToScrollDown);
    }
    public void MoveSplitGutterIcon2()
    {
      ActionsHelper.MoveScrollbar(_bySplitGutterIcon2, xyCoordsToScrollLeft);
    }
    #endregion methods
  }
}
