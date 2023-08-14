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

    private By _byLinkAnnotationIcon = By.Id("annotationIcon");

    private By _byUnlinkItemFromAnnotationIcon = By.Id("unlink");

    private By _byLinkItemFromAnnotationIcon = By.Id("link");

    private By _byCountTextBox = By.CssSelector("[data-test-field=\"count\"]");

    private By _byGreenLinkedBadge = By.CssSelector(".annotation-badge.linked-item");

    private By _byRedUnlinkedBadge = By.CssSelector(".annotation-badge.unlinked-item");

    private By _byLabelforGreenLinkedBadge = By.CssSelector(".annotation-type.col-5 span");

    private By _byLinkAnnotationFromCanvas = By.Id("snackbarOkButton");

    #endregion By Locator

    #region Methods

    public void ClickCanvasToolCountIcon() => ActionsHelper.Click(_byCanvasToolCountIcon);

    public void IsCountTextBoxDisabled() => ActionsHelper.IsElementEnabled(_byCountTextBox);

    public void ClickUnlinkAnnotation() => ActionsHelper.Click(_byUnlinkItemFromAnnotationIcon);

    public void ClickLinkAnnotationFromCanvas() => ActionsHelper.Click(_byLinkAnnotationFromCanvas);

    public void VerifyLinkAnnotationFromCanvasIsPresent()

    {
      WaitHelper.WaitUntilElementIsVisible(_byLinkAnnotationFromCanvas);
    }

    public void ClickLinkAnnotation() => ActionsHelper.Click(_byLinkItemFromAnnotationIcon);

    public void IsUnlinkItemFromAnnotationIconEnabled() => ActionsHelper.IsElementEnabled(_byUnlinkItemFromAnnotationIcon);

    public void IsLinkItemFromAnnotationIconEnabled() => ActionsHelper.IsElementEnabled(_byLinkItemFromAnnotationIcon);

    public void VerifyLinkAnnotationIsPresent()

    {
      WaitHelper.WaitUntilElementIsVisible(_byLinkAnnotationIcon);
    }

    public void VerifyLinkAnnotationIsNotPresent()

    {
      WaitHelper.WaitUntilElementIsInvisible(_byLinkAnnotationIcon);
    }

    public void VerifyGreenLinkedBadgIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byGreenLinkedBadge);

    public void VerifyRedUnlinkedBadgIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byRedUnlinkedBadge);

    public void VerifyLabelforGreenLinkedBadgeIsPresent() => WaitHelper.WaitUntilElementIsVisible(_byLabelforGreenLinkedBadge);

    //public void VerifyTextForLabel(string text) => WaitHelper.WaitUntilElementTextIsEqual(_byLabelforGreenLinkedBadge, text);

    #endregion Methods
  }
}
