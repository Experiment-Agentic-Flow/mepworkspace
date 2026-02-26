using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace liveCount_e2e.Pages.BatchDrawingVersioning
{
  public class BatchDrawingVersioningPage : BasePageModel
  {
    public BatchDrawingVersioningPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byCopyannotationsToNewVersionsButton = By.Id("version-drawings-copy-annotations");
    private By _byCurrentVersions = By.CssSelector("#version-drawings-selection-grid .dx-datagrid-rowsview tr.dx-data-row td.read-only-cell");
    private By _byDrawingVersioningSuccessSnackBar = By.Id("drawingVersioningSuccessSnackbar");
    private By _byDrawingVersioningSucessSnackBarMessage = By.CssSelector(".snackbar-content");
    private By _byLinkDrawingButton = By.Id("linkDrawingButton");
    private By _byLinkedDrawings = By.Id("linkedDrawings");
    private By _byNewVersions = By.CssSelector("#versionDrawingsContainer .dx-datagrid-rowsview tr.dx-data-row td.read-only-cell[aria-colindex='2']");
    private By _byUnlinkDrawingButton = By.Id("unlinkDrawingButton");
    private By _byVersionDrawingsContinueButton = By.CssSelector("#versionDrawingsContainer #version-drawings-continue");
    private By _byBatchVresionDialogLoadingOverlay = By.CssSelector(".dx-overlay-content.dx-resizable .dx-loadpanel");

    #endregion By Locators

    #region Methods

    public void ClickCopyAnnotationsToNewVersionsButton() => ActionsHelper.Click(_byCopyannotationsToNewVersionsButton);

    public void ClickLinkButton() => ActionsHelper.Click(_byLinkDrawingButton);

    public void ClickLinkedDrawings() => ActionsHelper.Click(_byLinkedDrawings);

    public void ClickVersionDrawingsContinueButton() => ActionsHelper.Click(_byVersionDrawingsContinueButton);

    public void IsDrawingVersioningSuccessSnackBarDisplayed() => ActionsHelper.IsElementDisplayed(_byDrawingVersioningSuccessSnackBar);

    public bool IsUnlinkDrawingButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byUnlinkDrawingButton);

    public void SelectCurrentVersions() => ActionsHelper.Click(_byCurrentVersions);

    public void IsCurrentVersionVisible() => ActionsHelper.IsElementDisplayed(_byCurrentVersions);

    public void SelectNewestVersions() => ActionsHelper.Click(_byNewVersions);

    public void VerifyDrawingVersioningSucessSnackBarMessage(string SucessSnackBarMessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byDrawingVersioningSucessSnackBarMessage, SucessSnackBarMessage);

    public void WaitUntilContinueButtonIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byVersionDrawingsContinueButton);

    public void WaitUntilBatchVersionDialogLoadingOverlayIsNotDisplayed() => WaitHelper.WaitUntilElementIsInvisible(_byBatchVresionDialogLoadingOverlay);
    #endregion Methods
  }
}
