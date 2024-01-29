using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.documentManager.Pages
{
  public class DocumentManagerPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public DocumentManagerPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Elements

    private By _byBlueAddButton = By.CssSelector("[class=\"button w-auto primary d-none d-lg-flex\"]");
    private By _byGreenCheckBox = By.CssSelector("[class=\"icon-font i32 tc-icon-check-circle\"]");
    private By _byUploadDrawingButton = By.CssSelector("[class=\"list-item\"]");
    private By _byUploadFilesButton = By.Id("fileUpload");

    #endregion By Elements
  }
}
