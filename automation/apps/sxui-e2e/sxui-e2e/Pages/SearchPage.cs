using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class SearchPage : BasePageModel
  {
    public SearchPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _buttonAddItem = By.Id("buttonAddItem");
    private By _buttonSearch = By.Id("btnSearch");
    private By _gridCheckBox = By.CssSelector(".dx-checkbox-icon");
    private By _inputSearch = By.Id("contentSearchInput");
    private By _modalAddItemBOMDropdown = By.CssSelector("[role='listbox'].scroll-host [role='option']");
    private By _modalAddItemsDropDownBoxProjects = By.Id("dropDownAssignToProject");
    private By _modalAddNewBOMButtonAdd = By.Id("addNewBomSubmitBtn");
    private By _modalAddNewBOMDescription = By.Id("bomDescription");
    private By _modalAddNewBOMName = By.Id("newBomName");
    private By _modalAddNewBOMPopup = By.Id("addNewBomPopupContainer");
    private By _modalButtonAddItem = By.Id("addItemsToBomSubmitBtn");
    private By _modalButtonAddNewBOM = By.Id("buttonCreateNewBOMOption");
    private By _modalDropDownBOMSelection = By.Id("bomSelectionDropdown");
    private By _modalDropDownButtonProjects = By.CssSelector(".dx-dropdowneditor-button");
    private By _modalDropDownProjects = By.CssSelector(".project-item");
    #endregion By Locators

    #region Methods

    public void ClickAddItemButton() => ActionsHelper.Click(_buttonAddItem);

    public void ClickAddNewBOMAddButton() => ActionsHelper.Click(_modalAddNewBOMButtonAdd);

    public void ClickAddNewBOMButton() => ActionsHelper.Click(_modalButtonAddNewBOM);

    public void ClickBomDropdown() => ActionsHelper.Click(_modalDropDownBOMSelection);

    public void ClickGridCheckBox(int index) => ActionsHelper.Click(_gridCheckBox, index: index);

    public void ClickModalAddButton() => ActionsHelper.Click(_modalButtonAddItem);

    public void ClickSearchButton() => ActionsHelper.Click(_buttonSearch);

    public void EnterBomName(string bomName) => ActionsHelper.ClickOnEqualText(_modalAddItemBOMDropdown, bomName);

    public void EnterNewBomDescription(string description) => ActionsHelper.SendKeys(_modalAddNewBOMDescription, description);

    public void EnterNewBomName(string name) => ActionsHelper.SendKeys(_modalAddNewBOMName, name);

    public void EnterProject(string project)
    {
      ActionsHelper.Click(_modalDropDownButtonProjects);
      ActionsHelper.ClickOnEqualText(_modalDropDownProjects, project);
    }

    public void EnterSearchData(string data) => ActionsHelper.SendKeys(_inputSearch, data);

    public void SelectExistingBom(string data)
    {
      ActionsHelper.Click(_modalDropDownButtonProjects);
      ActionsHelper.ClickOnEqualText(_modalDropDownProjects, data);
    }

    public void WaitUntilAddNewBomAddButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_modalAddNewBOMButtonAdd);

    public void WaitUntilAddNewBOMPopupIsVisible() => WaitHelper.WaitUntilElementIsVisible(_modalAddNewBOMPopup);

    public void WaitUntilProjectsDropDownBoxIsVisible() => WaitHelper.WaitUntilElementIsVisible(_modalAddItemsDropDownBoxProjects);

    public void WaitUntilSearchButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_buttonSearch);

    #endregion Methods
  }
}
