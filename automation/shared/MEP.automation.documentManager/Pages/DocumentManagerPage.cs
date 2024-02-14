using MEP.automation.core;
using MEP.automation.core.Values;
using MEP.automation.drawingUpload.Pages;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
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

    #endregion Methods
  }
}
