using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.graphicalTakeoff.Pages
{
  public class CanvasSnackbarPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public CanvasSnackbarPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byReviewSnackbarButton = By.CssSelector("#featureSnackbarOkButton");
    private By _bySnackbarCancelButton = By.Id("snackbarCancelButton");
    private By _bySnackBarNextButton = By.Id("snackbarOkButton");
    private By _bySnackBarTextContent = By.ClassName("snackbar-content");
    private By _bySnackbarMerge = By.Id("annotationMergeSnackbar");

    #endregion By Locators

    #region Methods

    public void ClickReviewSnackbarButton() => ActionsHelper.Click(_byReviewSnackbarButton);

    public void ClickSnackbarCancelButton()
    {
      try
      {
        ActionsHelper.Click(_bySnackbarCancelButton);
      }
      catch (System.Exception)
      {
        ActionsHelper.Click(_bySnackbarCancelButton);
      }
    }

    public void ClickSnackbarNextButton() => ActionsHelper.Click(_bySnackBarNextButton);

    public void IsReviewSnackbarButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byReviewSnackbarButton, 60000);

    public void IsReviewSnackbarButtonVisible() => ActionsHelper.IsElementVisible(_byReviewSnackbarButton, 60000);

    public void IsSnackbarCancelButtonVisible() => ActionsHelper.IsElementVisible(_bySnackbarCancelButton);

    public string ReturnTextSnackBarTextContent() => ActionsHelper.ReturnText(_bySnackBarTextContent);

    public void IsSnackbarMergeVisible() => ActionsHelper.IsElementVisible(_bySnackbarMerge);

    #endregion Methods
  }
}
