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

    private By _assignToProjectDropDownIcon = By.Id("dropDownAssignToProject");
    private By _assignToProjectDropDownItem = By.CssSelector(".project-item");
    private By _bOMDelete = By.Id("deleteContainer");
    private By _bOMDescription = By.Id("bomDescription");
    private By _bOMFirstRow = By.CssSelector("tbody[role= 'presentation'] > tr.dx-data-row");
    private By _bOMFormatDropDownIcon = By.Id("dropDownBomFormat");
    private By _bOMFormatDropDownItem = By.CssSelector(".bom-format-item");
    private By _bomListNoDataElement = By.CssSelector("div.dx-empty > span");
    private By _bOMName = By.Id("bomName");
    private By _breadcrumbBOM = By.Id("bom");
    private By _breadcrumbBOMList = By.Id("bomList");
    private By _breadcrumbProjectName = By.Id("projectName");
    private By _costCodeDropDownIcon = By.Id("dropDownCostCode");
    private By _costCodeDropDownItem = By.CssSelector(".cost-code-item");
    private By _createBOMButton = By.Id("createButton");
    private By _createBOMPopUp = By.Id("createBomContainer");
    private By _dropZone = By.CssSelector(".dx-fileuploader-input");
    private By _modalDelete = By.Id("btnDeleteBom");
    private By _projectName = By.Id("projectName");
    private By _checkbox = By.CssSelector(".dx-checkbox-icon");

    #endregion By Locators

    #region Methods

    public void ClickBOMDeleteButton() => ActionsHelper.Click(_bOMDelete);

    public void ClickBOMFirstRow() => ActionsHelper.Click(_bOMFirstRow);
    public void ClickCheckbox(int index = 0) => ActionsHelper.Click(_checkbox, index: index);

    public void ClickBreadcrumbBOMElement() => ActionsHelper.Click(_breadcrumbBOM);
    public void ClickBreadcrumbProjectname() => ActionsHelper.Click(_breadcrumbProjectName);
    public void ClickConfirmBomDeleteButton() => ActionsHelper.Click(_modalDelete);

    public void ClickCreateBOMButton() => ActionsHelper.Click(_createBOMButton);

    public void ClickProjectNameBreadCrumb() => ActionsHelper.Click(_projectName);

    public void EnterAssignToProject(string project)
    {
      ActionsHelper.Click(_assignToProjectDropDownIcon);
      ActionsHelper.ClickOnEqualText(_assignToProjectDropDownItem, project);
    }

    public void EnterBOMDescription(string description) => ActionsHelper.SendKeys(_bOMDescription, description);

    public void EnterBOMFormat(string format)
    {
      ActionsHelper.Click(_bOMFormatDropDownIcon);
      ActionsHelper.ClickOnEqualText(_bOMFormatDropDownItem, format);
    }

    public void EnterBOMName(string BOM) => ActionsHelper.SendKeys(_bOMName, BOM);

    public void EnterCostCode(string costcode)
    {
      ActionsHelper.Click(_costCodeDropDownIcon);
      ActionsHelper.ClickOnEqualText(_costCodeDropDownItem, costcode);
    }

    public string ReturnTextBomListNoDataElement() => ActionsHelper.ReturnText(_bomListNoDataElement);

    public void UploadFile(string folder, string fileName) => ActionsHelper.UploadFile(_dropZone, folder, fileName);

    public void WaitUntilBreadcrumbBOMListIsVisible() => WaitHelper.WaitUntilElementIsVisible(_breadcrumbBOMList);

    public void WaitUntilCreateBOMPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_createBOMPopUp);

    #endregion Methods
  }
}
