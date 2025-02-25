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
    private By _byCurrentVersions = By.CssSelector("[aria-colindex=\"1\"] [data-test-row=\"0\"][data-test-field=\"name\"]");
    private By _byDrawingVersioningSuccessSnackBar = By.Id("drawingVersioningSuccessSnackbar");
    private By _byDrawingVersioningSucessSnackBarMessage = By.CssSelector(".snackbar-content");
    private By _byLinkDrawingButton = By.Id("linkDrawingButton");
    private By _byLinkedDrawings = By.Id("linkedDrawings");
    private By _byNewVersions = By.CssSelector("[aria-colindex=\"2\"] [data-test-row=\"0\"][data-test-field=\"name\"]");
    private By _byUnlinkDrawingButton = By.Id("unlinkDrawingButton");
    private By _byVersionDrawingsCancelButton = By.Id("version-drawings-cancel");
    private By _byVersionDrawingsContinueButton = By.Id("version-drawings-continue");

    #endregion By Locators

    #region Methods

    public void ClickCopyAnnotationsToNewVersionsButton() => ActionsHelper.Click(_byCopyannotationsToNewVersionsButton);

    public void ClickLinkButton() => ActionsHelper.Click(_byLinkDrawingButton);

    public void ClickLinkedDrawings() => ActionsHelper.Click(_byLinkedDrawings);

    public void ClickVersionDrawingsContinueButton() => ActionsHelper.Click(_byVersionDrawingsContinueButton);

    public void IsDrawingVersioningSuccessSnackBarDisplayed() => ActionsHelper.IsElementDisplayed(_byDrawingVersioningSuccessSnackBar);

    public bool IsUnlinkDrawingButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byUnlinkDrawingButton);

    public bool IsVersionDrawingsCancelButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byVersionDrawingsCancelButton);

    public void SelectCurrentVersions() => ActionsHelper.Click(_byCurrentVersions);

    public void SelectNewestVersions() => ActionsHelper.Click(_byNewVersions);

    public void VerifyDrawingVersioningSucessSnackBarMessage(string SucessSnackBarMessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byDrawingVersioningSucessSnackBarMessage, SucessSnackBarMessage);

    #endregion Methods
  }
}
