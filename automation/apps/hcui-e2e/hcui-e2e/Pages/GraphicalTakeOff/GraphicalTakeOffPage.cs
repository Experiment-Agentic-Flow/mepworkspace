using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class GraphicalTakeOffPage : BasePageModel
  {
    public GraphicalTakeOffPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _CancelDeleteAnnotation = By.Id("button-cancel");
    private By _byCommitContextMenu = By.Id("commitRunMenuItem");
    private By _byCombineWindowsButton = By.Id("btnCombinePrimaryDwg");
    private By _byDeleteAnnotation = By.Id("buttonDeleteAnnotations");
    private By _byDeleteTakeoffItemDialog = By.Id("deleteTakeoffItemDialog");
    private By _bySeparateWindowsButton = By.Id("btnSplitPrimaryDwg");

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

    #endregion methods
  }
}
