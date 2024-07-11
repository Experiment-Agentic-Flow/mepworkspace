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

    private By _bOMDelete = By.Id("deleteContainer");
    private By _bOMDescription = By.Id("bomDescription");
    private By _bomListNoDataElement = By.CssSelector("div.dx-empty > span");
    private By _bOMName = By.Id("bomName");
    private By _breadcrumbBOM = By.Id("bom");
    private By _breadcrumbBOMList = By.Id("bomList");
    private By _breadcrumbProjectName = By.Id("projectName");
    private By _buttonCombineBOMs = By.Id("combineBomsMenuBtn");
    private By _buttonCreateBOM = By.Id("createButton");
    private By _buttonMoreActions = By.Id("moreActionsBtn");
    private By _checkbox = By.CssSelector(".dx-checkbox-icon");
    private By _createBOMPopUp = By.Id("createBomContainer");
    private By _dropZone = By.CssSelector(".dx-fileuploader-input");
    private By _modalDelete = By.Id("btnDeleteBom");
    private By _projectName = By.Id("projectName");

    #endregion By Locators

    #region Create New BOM modal locators

    private By _modalAssignToProjectDropDownIcon = By.Id("dropDownAssignToProject");
    private By _modalAssignToProjectDropDownItem = By.CssSelector(".project-item");
    private By _modalBomFormatDropDownIcon = By.Id("dropDownBomFormat");
    private By _modalBomFormatDropDownItem = By.CssSelector(".bom-format-item");
    private By _modalCostCodeDropDownIcon = By.Id("dropDownCostCode");
    private By _modalCostCodeDropDownItem = By.CssSelector(".cost-code-item");

    #endregion Create New BOM modal locators

    #region Combine BOMs modal locators

    private By _modalCombineBOMs = By.CssSelector("div > .dx-popup-title[role='toolbar']");
    private By _modalButtonCombineBoms = By.Id("combineBomsBtn");
    private By _modalCombinedBomDescription = By.Id("newBomDescription");
    private By _modalCombinedBomName = By.Id("newBomName");

    #endregion Combine BOMs modal locators

    #region Methods

    public void ClickBOMDeleteButton() => ActionsHelper.Click(_bOMDelete);

    public void ClickBreadcrumbBOMElement() => ActionsHelper.Click(_breadcrumbBOM);

    public void ClickBreadcrumbProjectname() => ActionsHelper.Click(_breadcrumbProjectName);

    public void ClickCheckbox(int index = 0) => ActionsHelper.Click(_checkbox, index: index);

    public void ClickCombineBOMsButton() => ActionsHelper.Click(_modalButtonCombineBoms);

    public void ClickCombineBOMsMenuButton() => ActionsHelper.Click(_buttonCombineBOMs);

    public void ClickConfirmBomDeleteButton() => ActionsHelper.Click(_modalDelete);

    public void ClickCreateBOMButton() => ActionsHelper.Click(_buttonCreateBOM);

    public void ClickMoreActionsButton() => ActionsHelper.Click(_buttonMoreActions);

    public void ClickProjectNameBreadCrumb() => ActionsHelper.Click(_projectName);

    public void EnterAssignToProject(string project)
    {
      ActionsHelper.Click(_modalAssignToProjectDropDownIcon);
      ActionsHelper.ClickOnEqualText(_modalAssignToProjectDropDownItem, project);
    }

    public void EnterBOMDescription(string description) => ActionsHelper.SendKeys(_bOMDescription, description);

    public void EnterBOMFormat(string format)
    {
      ActionsHelper.Click(_modalBomFormatDropDownIcon);
      ActionsHelper.ClickOnEqualText(_modalBomFormatDropDownItem, format);
    }

    public void EnterBOMName(string BOM) => ActionsHelper.SendKeys(_bOMName, BOM);

    public void EnterCombinedBomDescription(string description) => ActionsHelper.SendKeys(_modalCombinedBomDescription, description);

    public void EnterCombinedBomName(string name) => ActionsHelper.SendKeys(_modalCombinedBomName, name + Keys.Tab);

    public void EnterCostCode(string costcode)
    {
      ActionsHelper.Click(_modalCostCodeDropDownIcon);
      ActionsHelper.ClickOnEqualText(_modalCostCodeDropDownItem, costcode);
    }

    public string ReturnTextBomListNoDataElement() => ActionsHelper.ReturnText(_bomListNoDataElement);

    public void UploadFile(string folder, string fileName) => ActionsHelper.UploadFile(_dropZone, folder, fileName);

    public void WaitUntilBreadcrumbBOMListIsVisible() => WaitHelper.WaitUntilElementIsVisible(_breadcrumbBOMList);

    public void WaitUntilTextIsPresentCombineBomsModal() => WaitHelper.WaitUntilTextIsPresentInElementLocated(_modalCombineBOMs, "Combine BOMs");
    public void WaitUntilCreateBOMPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_createBOMPopUp);

    #endregion Methods
  }
}
