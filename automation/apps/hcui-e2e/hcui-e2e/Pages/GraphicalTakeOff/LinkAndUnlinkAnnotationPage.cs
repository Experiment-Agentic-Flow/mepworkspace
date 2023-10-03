using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.GraphicalTakeOff
{
  public class LinkAndUnlinkAnnotationPage : BasePageModel
  {
    public LinkAndUnlinkAnnotationPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locator

    private By _byCanvasToolCountIcon = By.Id("canvasToolManualCount");
    private By _byUnlinkItemFromAnnotationIcon = By.Id("unlink");
    private By _byRedUnlinkedBadge = By.CssSelector(".annotation-badge.unlinked-item");
    private By _byGreenLinkedBadge = By.CssSelector(".annotation-badge.linked-item");
    private By _byLinkAnnotationFromCanvas = By.Id("snackbarOkButton");
    private By _byLinkAnnotationIcon = By.Id("annotationIcon");
    private By _byLinkItemFromAnnotationIcon = By.Id("link");
    private By _byTotalCountValue = By.CssSelector(".annotation-details .annotation-detail-value");
    private By _byCanvasToolLengthIcon = By.Id("canvasToolLength");

    #endregion By Locator

    #region Methods

    public string ReturnTextFromTotalCount(int index) => ActionsHelper.ReturnText(_byTotalCountValue, index);

    public void ClickCanvasToolLengthIcon() => ActionsHelper.Click(_byCanvasToolLengthIcon);

    public void ClickCanvasToolCountIcon() => ActionsHelper.Click(_byCanvasToolCountIcon);

    public void ClickLinkAnnotation() => ActionsHelper.Click(_byLinkItemFromAnnotationIcon);

    public void ClickLinkButton() => ActionsHelper.Click(_byLinkAnnotationFromCanvas);

    public void IsLinkButtonEnabled() => ActionsHelper.IsElementEnabled(_byLinkAnnotationFromCanvas);

    public void IsUnlinkAnnotationEnabled() => ActionsHelper.IsElementEnabled(_byUnlinkItemFromAnnotationIcon);

    public void IsLinkItemFromAnnotationIconEnabled() => ActionsHelper.IsElementEnabled(_byLinkItemFromAnnotationIcon);

    public void VerifyGreenLinkedBadgIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byGreenLinkedBadge);

    public void ClickUnlinkAnnotation() => ActionsHelper.Click(_byUnlinkItemFromAnnotationIcon);

    public void VerifyLinkAnnotationIsNotPresent() => WaitHelper.WaitUntilElementIsInvisible(_byLinkAnnotationIcon);

    public void VerifyRedUnlinkedBadgIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byRedUnlinkedBadge);

    public void VerifyLinkAnnotationIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byLinkAnnotationIcon);

    #endregion Methods
  }
}
