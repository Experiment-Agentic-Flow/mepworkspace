using MEP.automation.core;
using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumExtras.WaitHelpers;
using System.Reflection;

namespace MEP.automation.documentManager.Pages
{
  public enum ModelFileExtension
  {
    ifc
  }
  public class DocumentManagerPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public DocumentManagerPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Elements

    private By _byBlueAddButton = By.CssSelector("[class=\"text-ellipsis m-width-0\"]");
    private By _byUploadModelFileInputField = By.CssSelector("input[type=\"file\"]");
    private By _byUploadCompleteText = By.CssSelector("[class=\"title text-ellipsis\"]");
    private By _byUploadFilesOption = By.XPath("//div[@class='dropdown-pane w-auto is-open right']//li[.='Upload files']");
    private By _byDrawingWithAnnotationsLinkText = By.XPath("//a[contains(text(),'Drawings with Annotations')]");
    private By _byFirstDrawingWithAnnotations = By.CssSelector("div[aria-colindex='2'] a.link-secondary");

    #endregion By Elements

    #region // IWebElement elements

    private IWebElement UploadModelFileInputField => WebDriver.FindElement(_byUploadModelFileInputField);

    #endregion // IWebElement elements

    #region Methods

    public void ClickBlueAddButton() => ActionsHelper.ClickOnEqualText(_byBlueAddButton, "Add");

    public bool IsUploadCompleteTextDisplayed() => ActionsHelper.IsElementTextPresent(_byUploadCompleteText, "Upload Complete");

    public void SelectUploadFilesOption() => ActionsHelper.Click(_byUploadFilesOption);

    public void UploadModel(string modelFileName, ModelFileExtension fileExtension)
    {
      var currentPath = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
      var s = Path.DirectorySeparatorChar;
      var modelPath = $"{currentPath}{s}ModelFiles{s}{modelFileName}.{fileExtension.ToString().ToLower()}";

      UploadModelFileInputField.SendKeys(modelPath);
    }

    public void WaitUntilBlueAddButtonVisible()
    {
      WaitHelper.WaitUntilElementIsVisible(_byBlueAddButton);
    }

    public void ClickDrawingsWithAnnotationsLink() => ActionsHelper.Click(_byDrawingWithAnnotationsLinkText);
    public void WaitUntilDrawingsWithAnnotationsLinkVisible() => WaitHelper.WaitUntilElementIsVisible(_byDrawingWithAnnotationsLinkText, 90000);


    public void SwitchToDocManagerIframe()
    {
      var wait = new WebDriverWait(WebDriver, TimeSpan.FromSeconds(10));
      var iframe = wait.Until(ExpectedConditions.ElementExists(By.Id("explorerIframe")));
      WebDriver.SwitchTo().Frame(iframe);
    }

    public string GetTextFirstDrawingName()
    {
      return ActionsHelper.ReturnText(_byFirstDrawingWithAnnotations, 0);
    }

    public void WaitForFirstDrawingLinkVisible()
    {
      WaitHelper.WaitUntilElementIsVisible(_byFirstDrawingWithAnnotations);
    }
    #endregion Methods
  }
}
