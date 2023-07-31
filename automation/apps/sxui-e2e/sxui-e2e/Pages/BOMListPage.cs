using MEP.automation.core;
using MEP.automation.core.Helpers;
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
    private By _byAssignToProjectInput = By.Id("inputAssignToProject");
    private By _byAssignToProjectValue = By.CssSelector("[data-test-assign-project-select-item='CreateProject']");
    private By _byBOM = By.CssSelector("[data-test-field='name']");
    private By _byBOMDescription = By.Id("bomDescription");
    private By _byBOMFormatDropDownIcon = By.Id("dropDownBomFormat");
    private By _byBOMFormatValue = By.CssSelector("[data-test-bom-format-select-item='Accubid Anywhere']");
    private By _byBOMName = By.Id("bomName");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCostCodeDropDownIcon = By.Id("dropDownCostCode");
    private By _byCostCodeValue = By.CssSelector("[data-test-cost-code-select-item='test2']");
    private By _byCreateBOMPopUp = By.Id("createBomContainer");
    private By _byCreateNewBOMButton = By.Id("createNewBom");
    private By _byDropZone = By.CssSelector(".dx-fileuploader-input");
    private By _byProjectName = By.Id("projectName");

    #endregion By Locators

    #region Methods

    public void ClickAssignToProjectDropDown() => ActionsHelper.Click(_byAssignToProjectDropDownIcon);

    public void ClickAssignToProjectValue() => ActionsHelper.Click(_byAssignToProjectValue);

    public void ClickBOMCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickBOMFormatDropDown() => ActionsHelper.Click(_byBOMFormatDropDownIcon);

    public void ClickBOMFormatValue() => ActionsHelper.Click(_byBOMFormatValue);

    public void ClickCostCodeDropDown() => ActionsHelper.Click(_byCostCodeDropDownIcon);

    public void ClickCostCodeValue() => ActionsHelper.Click(_byCostCodeValue);

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byCreateNewBOMButton);

    public void DoubleClickFirstBOM() => ActionsHelper.DoubleClick(_byBOM);

    public void EnterAssignToProjectText(string project) => ActionsHelper.SendKeys(_byAssignToProjectInput, project);

    public void EnterBOMDescription(string description) => ActionsHelper.SendKeys(_byBOMDescription, description);

    public void EnterBOMName(string BOM) => ActionsHelper.SendKeys(_byBOMName, BOM);

    public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);

    public void UploadFile(string folder, string fileName) => ActionsHelper.UploadFile(_byDropZone, folder, fileName);

    public void WaitUntilCreateBOMPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateBOMPopUp);

    #endregion Methods
  }
}
