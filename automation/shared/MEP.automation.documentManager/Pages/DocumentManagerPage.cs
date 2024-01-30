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

    private By _byAddDrawingsButton = By.Id("add-drawings-button");
    private By _byAddDrawingsConfirmButton = By.Id("add-drawings-confirm");
    private By _byBlueAddButton = By.CssSelector("[class=\"text-ellipsis m-width-0\"]");
    private By _byBrowseFilesButton = By.CssSelector("[class=\"button secondary mt-2 mb-4\"]");
    private By _byDocumentManagerFileItemLabel = By.CssSelector(".file-item-label");
    private By _byDocumentManagerRootFolder = By.CssSelector("[class=\"tree-item\"]");
    private By _byUploadCompleteText = By.CssSelector("[class=\"title text-ellipsis\"]");
    private By _byUploadDrawingButton = By.XPath("//div[@class='dropdown-pane w-auto is-open right']//li[.='Upload files']");

    #endregion By Elements

    #region Methods

    public void ClickAddDrawingsButton() => ActionsHelper.Click(_byAddDrawingsButton);

    public void ClickAddDrawingsConfirmButton() => ActionsHelper.Click(_byAddDrawingsConfirmButton);

    public void ClickBlueAddButton() => ActionsHelper.ClickOnEqualText(_byBlueAddButton, "Add");

    public void ClickBrowseFilesButton() => ActionsHelper.Click(_byBrowseFilesButton);

    public void ClickFileItemLabel(int index) => ActionsHelper.Click(_byDocumentManagerFileItemLabel, index: index);

    public void ClickRootFolder(int index) => ActionsHelper.Click(_byDocumentManagerRootFolder, index: index);

    public void ClickUploadDrawingButton() => ActionsHelper.Click(_byUploadDrawingButton);

    public bool IsUploadCompleteTextDisplayed() => ActionsHelper.IsElementTextPresent(_byUploadCompleteText, "Upload Complete");

    #endregion Methods
  }
}
