using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class LinkAndUnlinkAnnotationPage : BasePageModel
  {
    public LinkAndUnlinkAnnotationPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locator

    private By _byCancelLinkAnnotation = By.Id("snackbarCancelButton");
    private By _byCanvasToolCountIcon = By.CssSelector("[data-test-id = \"canvasToolManualCount\"]");
    private By _byCanvasToolLengthIcon = By.CssSelector("[data-test-id = \"canvasLengthTakeoff\"]");
    private By _byGreenLinkedBadge = By.CssSelector(".annotation-badge.linked-item");
    private By _byLinkAnnotationFromCanvas = By.CssSelector("[data-test-id=\"linkToEstimatingButton\"]");
    private By _byLinkAnnotationIcon = By.Id("annotationIcon");
    private By _byLinkItemFromAnnotationIcon = By.Id("link");
    private By _byRedUnlinkedBadge = By.CssSelector(".annotation-badge.unlinked-item");
    private By _byTotalValue = By.CssSelector("#annotation-content .annotation-detail-value");
    private By _byUnlinkItemFromAnnotationIcon = By.Id("unlink");

    #endregion By Locator

    #region Methods

    public string ReturnTextFromTotalValue(int index) => ActionsHelper.ReturnText(_byTotalValue, index);

    public void ClickCancelLinkAnnotationButton() => ActionsHelper.Click(_byCancelLinkAnnotation);

    public void ClickCanvasToolCountIcon() => ActionsHelper.Click(_byCanvasToolCountIcon);

    public void ClickCanvasToolLengthIcon() => ActionsHelper.Click(_byCanvasToolLengthIcon);

    public void ClickLinkAnnotation() => ActionsHelper.Click(_byLinkItemFromAnnotationIcon);

    public void ClickLinkButton() => ActionsHelper.Click(_byLinkAnnotationFromCanvas);

    public void ClickUnlinkAnnotation() => ActionsHelper.Click(_byUnlinkItemFromAnnotationIcon);

    public void IsCancelLinkAnnotationButtonEnabled() => ActionsHelper.IsElementEnabled(_byCancelLinkAnnotation);

    public void IsLinkButtonEnabled() => ActionsHelper.IsElementEnabled(_byLinkAnnotationFromCanvas);

    public void IsLinkItemFromAnnotationIconEnabled() => ActionsHelper.IsElementEnabled(_byLinkItemFromAnnotationIcon);

    public void IsUnlinkAnnotationEnabled() => ActionsHelper.IsElementEnabled(_byUnlinkItemFromAnnotationIcon, Times.THREE_SECONDS);

    public void VerifyGreenLinkedBadgIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byGreenLinkedBadge);

    public void VerifyLinkAnnotationIsNotPresent() => WaitHelper.WaitUntilElementIsInvisible(_byLinkAnnotationIcon);

    public void VerifyLinkAnnotationIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byLinkAnnotationIcon);

    public void VerifyRedUnlinkedBadgIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byRedUnlinkedBadge);

    #endregion Methods
  }
}
