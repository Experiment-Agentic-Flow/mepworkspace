using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.documentManager.Pages;
using MEP.automation.drawingUpload.Helper;
using MEP.automation.drawingUpload.Pages;

namespace MEP.automation.documentManager.Helper
{
  public class DocumentManagerHelper
  {
    private DocumentManagerPage _documentManagerPage;
    private DrawingsHelper _drawingsHelper;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;

    public DocumentManagerHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _documentManagerPage = new DocumentManagerPage(_webDriverManager);
      _drawingsHelper = new DrawingsHelper(_webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
    }

    // Clicks the Add button, selects the Upload files option, and uploads a model file
    public void UploadAModelFileToTheDocumentManager(string modelFileName, ModelFileExtension modelFileExtension)
    {
      _webDriverManager.WebDriver.SwitchTo().Frame(0);
      _documentManagerPage.WaitUntilBlueAddButtonVisible();
      _documentManagerPage.ClickBlueAddButton();
      _documentManagerPage.SelectUploadFilesOption();
      _documentManagerPage.UploadModel(modelFileName, modelFileExtension);
      _documentManagerPage.IsUploadCompleteTextDisplayed();
      _webDriverManager.WebDriver.SwitchTo().DefaultContent();
      Thread.Sleep(30000);
    }

    public void UploadDrawingToDocumentManager(string drawingName)
    {
      _webDriverManager.WebDriver.SwitchTo().Frame(0);
      _waitHelper.PowerNap("large");
      _documentManagerPage.ClickBlueAddButton();
      _waitHelper.PowerNap("medium");
      _documentManagerPage.SelectUploadFilesOption();
      _drawingsHelper.UploadAnyDrawingToDocumentManager(drawingName, FileExtension.Png);
      _documentManagerPage.IsUploadCompleteTextDisplayed();
      _webDriverManager.WebDriver.SwitchTo().ParentFrame();
    }
  }
}
