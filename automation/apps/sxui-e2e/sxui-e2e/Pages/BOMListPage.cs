using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class BOMListPage : BasePageModel
  {
    public BOMListPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byAssignToProjectDropDownIcon = By.Id("dropDownAssignToProject");
    private By _byAssignToProjectDropDownItem = By.CssSelector(".project-item");
    private By _byBOM = By.CssSelector("[data-test-field='name']");
    private By _byBOMDelete = By.Id("deleteContainer");
    private By _byBOMDescription = By.Id("bomDescription");
    private By _byBOMFirstRow = By.CssSelector("tbody[role= 'presentation'] > tr.dx-data-row");
    private By _byBOMFormatDropDownIcon = By.Id("dropDownBomFormat");
    private By _byBOMFormatDropDownItem = By.CssSelector(".bom-format-item");
    private By _byBOMName = By.Id("bomName");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCostCodeDropDownIcon = By.Id("dropDownCostCode");
    private By _byCostCodeDropDownItem = By.CssSelector(".cost-code-item");
    private By _byCreateBOMButton = By.Id("createButton");
    private By _byCreateBOMPopUp = By.Id("createBomContainer");
    private By _byCreatedByHeader = By.CssSelector("[data-test-header='createdByName']");
    private By _byCreateNewBOMButton = By.Id("createNewBom");
    private By _byDateCreatedHeader = By.CssSelector("[data-test-header='createdDate']");
    private By _byDateLastUpdatedHeader = By.CssSelector("[data-test-header='lastUpdatedDate']");
    private By _byDescriptionHeader = By.CssSelector("[data-test-header='description']");
    private By _byDropZone = By.CssSelector(".dx-fileuploader-input");
    private By _byNameHeader = By.CssSelector("[data-test-header='name']");
    private By _byProjectName = By.Id("projectName");
    private By _bySourceTypeHeader = By.CssSelector("[data-test-header='applicationName']");
    //private By _byToolbarItemsContainer = By.CssSelector("div.dx-toolbar-items-container");

    private By _byProjectNameHeader = By.CssSelector("[data-test-header='projectName']");
    private By _byBomListNoDataElement = By.CssSelector("div.dx-empty > span");

    #endregion By Locators

    #region By Locators DeleteBOM modal
    
    private By _byModalDelete = By.Id("modalSubmit");
    private By _byToastSuccessElement = By.CssSelector(".dx-toast-success");
    #endregion

    public IWebElement bomListFirstRow => WebDriver.FindElement(By.CssSelector("tbody[role= 'presentation'] > tr.dx-data-row"));
    public IWebElement bomListDatagrid => WebDriver.FindElement(By.CssSelector("div.dx-scrollable-content table > tbody[role= 'presentation']"));

    #region Methods Delete BOM modal
    public void ClickConfirmBomDeleteButton() => ActionsHelper.Click(_byModalDelete);
    public void WaitUntilToastPopupIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastSuccessElement);
    public string ReturnTextFromToastPopup() => ActionsHelper.ReturnText(_byToastSuccessElement);
    #endregion

    #region Methods

    public void ClickBOMCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCreateBOMButton() => ActionsHelper.Click(_byCreateBOMButton);

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byCreateNewBOMButton);

    public void DoubleClickFirstBOM() => ActionsHelper.DoubleClick(_byBOM);
    public void SingleClickFirstBOM() => ActionsHelper.Click(_byBOM);
    //public void WaitUntilBOMFirstRowIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byBOMFirstRow);
    public void SelectBOMFirstRow() => ActionsHelper.Click(_byBOMFirstRow);

    //public void ClickToolbarItemsElement() => ActionsHelper.Click(_byToolbarItemsContainer);
    public void ClickBOMDeleteButton() => ActionsHelper.Click(_byBOMDelete);
    public void EnterAssignToProject(string project)
    {
      ActionsHelper.Click(_byAssignToProjectDropDownIcon);
      ActionsHelper.ClickOnEqualText(_byAssignToProjectDropDownItem, project);
    }

    public void EnterBOMDescription(string description) => ActionsHelper.SendKeys(_byBOMDescription, description);

    public void EnterBOMFormat(string format)
    {
      ActionsHelper.Click(_byBOMFormatDropDownIcon);
      ActionsHelper.ClickOnEqualText(_byBOMFormatDropDownItem, format);
    }

    public void EnterBOMName(string BOM) => ActionsHelper.SendKeys(_byBOMName, BOM);

    public void EnterCostCode(string costcode)
    {
      ActionsHelper.Click(_byCostCodeDropDownIcon);
      ActionsHelper.ClickOnEqualText(_byCostCodeDropDownItem, costcode);
    }

    public string ReturnCreatedByHeader() => ActionsHelper.ReturnText(_byCreatedByHeader);
    public string ReturnDateCreatedHeader() => ActionsHelper.ReturnText(_byDateCreatedHeader);
    public string ReturnDateLastUpdatedHeader() => ActionsHelper.ReturnText(_byDateLastUpdatedHeader);
    public string ReturnDescriptionHeader() => ActionsHelper.ReturnText(_byDescriptionHeader);
    public string ReturnNameHeader() => ActionsHelper.ReturnText(_byNameHeader);
    public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);
    public string ReturnProjectNameHeader() => ActionsHelper.ReturnText(_byProjectNameHeader);
    public void ClickProjectNameBreadCrumb() => ActionsHelper.Click(_byProjectName);
    public string ReturnSourceTypeHeader() => ActionsHelper.ReturnText(_bySourceTypeHeader);

    public void UploadFile(string folder, string fileName) => ActionsHelper.UploadFile(_byDropZone, folder, fileName);

    public void WaitUntilCreateBOMPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateBOMPopUp);
    public string ReturnTextBomListNoDataElement() => ActionsHelper.ReturnText(_byBomListNoDataElement);

    #endregion Methods
  }
}
