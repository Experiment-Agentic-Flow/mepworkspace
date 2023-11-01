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
    private By _byAssignToProjectDropDownItem = By.CssSelector(".project-item");
    private By _byBOM = By.CssSelector("[data-test-field='name']");
    private By _byBOMDescription = By.Id("bomDescription");
    private By _byBOMFormatDropDownIcon = By.Id("dropDownBomFormat");
    private By _byBOMFormatDropDownItem = By.CssSelector(".bom-format-item");
    private By _byBOMName = By.Id("bomName");
    private By _byCancelButton = By.Id("cancelButton");
    private By _byCostCodeDropDownIcon = By.Id("dropDownCostCode");
    private By _byCostCodeDropDownItem = By.CssSelector(".cost-code-item");
    private By _byCreateBOMButton = By.Id("createButton");
    private By _byCreateBOMPopUp = By.Id("createBomContainer");
    private By _byCreateNewBOMButton = By.Id("createNewBom");
    private By _byDropZone = By.CssSelector(".dx-fileuploader-input");
    private By _byProjectName = By.Id("projectName");

    #endregion By Locators

    #region Methods

    public void ClickBOMCancelButton() => ActionsHelper.Click(_byCancelButton);

    public void ClickCreateBOMButton() => ActionsHelper.Click(_byCreateBOMButton);

    public void ClickCreateNewBOMButton() => ActionsHelper.Click(_byCreateNewBOMButton);

    public void DoubleClickFirstBOM() => ActionsHelper.DoubleClick(_byBOM);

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

    public string ReturnProjectName() => ActionsHelper.ReturnText(_byProjectName);

    public void UploadFile(string folder, string fileName) => ActionsHelper.UploadFile(_byDropZone, folder, fileName);

    public void WaitUntilCreateBOMPopUpVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateBOMPopUp);

    #endregion Methods
  }
}
