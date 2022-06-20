using MEP.automation.core;
using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;


namespace hcui_e2e.Pages.FavoritesLists
{
  [Binding]
  public class FavoritesListsPage : BasePageModel
  {

    private IWebElement _addItemsButton => WebDriver.FindElement(By.Id("createButton"));
    private IReadOnlyCollection<IWebElement> _allCatalogNumbers => WebDriver.FindElements(By.CssSelector("[data-test-field=\"catalogNumber\"]"));
    private IReadOnlyCollection<IWebElement> _allDescriptions => WebDriver.FindElements(By.CssSelector("[data-test-field=\"description\"]"));
    private IReadOnlyCollection<IWebElement> _allFavoritesListsNames => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IReadOnlyCollection<IWebElement> _allItemTypes => WebDriver.FindElements(By.CssSelector("[data-test-field=\"itemType\"]"));
    private IReadOnlyCollection<IWebElement> _allManufacturers => WebDriver.FindElements(By.CssSelector("[data-test-field=\"manufacturer\"]"));
    private IReadOnlyCollection<IWebElement> _allNameDisplayed => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IReadOnlyCollection<IWebElement> _allSizes => WebDriver.FindElements(By.CssSelector("[data-test-field=\"size\"]"));
    private IReadOnlyCollection<IWebElement> _allSources => WebDriver.FindElements(By.CssSelector("[data-test-field=\"source\"]"));
    private IWebElement _cancelButton => WebDriver.FindElement(By.Id("modalCancel"));
    private IWebElement _contentLanguageDropdown => WebDriver.FindElement(By.Id("favouriteContentLanguageSelect"));
    private IReadOnlyCollection<IWebElement> _contentLanguageOption => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));
    private IWebElement _createButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _createListButton => WebDriver.FindElement(By.Id("createButton"));
    private IWebElement _deleteButton => WebDriver.FindElement(By.Id("deleteButton"));
    private IWebElement _editButton => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _favoritesLists => WebDriver.FindElement(By.Id("Favorites Lists"));
    private IWebElement _favoritesListsLink => WebDriver.FindElement(By.Id("Favorites Lists"));    
    private IWebElement _industryDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"industry\"]"));
    private IWebElement _industryDropdownArrow => WebDriver.FindElement(By.ClassName("ng-arrow-wrapper"));
    private IWebElement _industrySelect => WebDriver.FindElement(By.Id("favouriteIndustrySelect"));
    private IWebElement _itemLibraryLink => WebDriver.FindElement(By.Id("Item Library"));
    private IReadOnlyCollection<IWebElement> _industryToSelect => WebDriver.FindElements(By.ClassName("ng-option-label"));
    private IWebElement _languageSelect => WebDriver.FindElement(By.Id("favouriteContentLanguageSelect"));
    private IWebElement _menuMyContent => WebDriver.FindElement(By.Id("menuMycontent"));
    
    public IWebElement _menuProjects => WebDriver.FindElement(By.Id("menuProjects"));
    private IWebElement _modalSubmit => WebDriver.FindElement(By.Id("modalSubmit"));    
    private IWebElement _nameDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"name\"]"));
    private IWebElement _nameTextbox => WebDriver.FindElement(By.Name("favouriteNameInput"));
    private IWebElement _noItemsMessage => WebDriver.FindElement(By.Id("noItemsMessage"));
    private IWebElement _saveButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.Id("modalSubmit"));

    public FavoritesListsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    WebDriverManager _webDriverManager;
    public string CatalogNumberDisplayed(int elementNo) => ActionsHelper.ReturnText(_allCatalogNumbers.ElementAt(elementNo), By.CssSelector("[data-test-field=\"catalogNumber\"]"));
    public void ClickAddItemsButton() => ActionsHelper.Click(_addItemsButton);
    public void ClickCancelButton() => ActionsHelper.Click(_cancelButton);
    public void ClickContentLanguageDropdown() => ActionsHelper.Click(_contentLanguageDropdown);
    public void ClickCreateButton() => ActionsHelper.Click(_createButton);
    public void ClickCreateListButton() => ActionsHelper.Click(_createListButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_deleteButton);    
    public void ClickEditButton() => ActionsHelper.Click(_editButton);
    public void ClickFavoriteItemAt(int elementNo) => ActionsHelper.DblClick(_allCatalogNumbers.ElementAt(elementNo));
    public void ClickFavoritesListsLink() 
    {
      NavigationHelper.ClickOnNavigationLink(_favoritesListsLink);
      WaitHelper.WaitUntilUrlContains("favorites", Times.MINUTE);
    }
    public void ClickFirstInFavoritesList() => ActionsHelper.Click(_allCatalogNumbers.ElementAt(0));
    public void ClickFirstList() => ActionsHelper.Click(_allFavoritesListsNames.ElementAt(0));    
    public void ClickFavoritesLists() => ActionsHelper.Click(_favoritesLists);
    public void ClickIndustryDropdownArrow() => ActionsHelper.Click(_industryDropdownArrow);
    public void ClickIndustySelect() => ActionsHelper.Click(_industrySelect);
    public void ClickItemLibraryLink() => ActionsHelper.Click(_itemLibraryLink);
    public void ClickLanguageSelect() => ActionsHelper.Click(_languageSelect);
    public void ClickLastList() => ActionsHelper.Click(_allFavoritesListsNames.ElementAt(CountOfAllListsDisplayed()));
    public void ClickListAt(int elementNo) => ActionsHelper.DblClick(_allFavoritesListsNames.ElementAt(elementNo));
    public void ClickMenuMyContent() =>  ActionsHelper.Click(_menuMyContent);
   

    public void ClickMenuProjects() => ActionsHelper.Click(_menuProjects);
   
    public void ClickModalSubmit() => ActionsHelper.Click(_modalSubmit);
    public void ClickNameDisplayed(int i)
    {
      Actions actions = new Actions(WebDriver);
      ActionsHelper.Click(_allNameDisplayed.ElementAt(i), Times.ONE_SECOND);
      actions.SendKeys(Keys.ArrowDown).Build().Perform();
    }
    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);
    public void ClickYesDeleteButton() => ActionsHelper.Click(_yesDeleteButton);    
    public int CountOfAllFavoritesListsDisplayed() => _allFavoritesListsNames.Count;
    public int CountOfAllListsDisplayed() => _allFavoritesListsNames.Count;
    public int CountNameDisplayed() => ActionsHelper.ReturnCount(_allNameDisplayed, By.CssSelector("[data-test-field=\"name\"]"), 300);
    public string DescriptionDisplayed(int elementNo) => ActionsHelper.ReturnText(_allDescriptions.ElementAt(elementNo), By.CssSelector("[data-test-field=\"description\"]"));
    public void DoubleClickListAt(int elementNo) => ActionsHelper.DblClick(_allFavoritesListsNames.ElementAt(elementNo));
    public void ClearName()
    {  
      ActionsHelper.DblClick(_nameTextbox);
      _nameTextbox.SendKeys(Keys.Delete);    
    }
    public void EnterName(string listName) => ActionsHelper.SendKeys(_nameTextbox, listName);    
    public string IndustryDisplayed() => ActionsHelper.ReturnText(_industryDisplayed, By.CssSelector("[data-test-field=\"industry\"]"));
    public string ItemTypeDisplayed(int elementNo) => ActionsHelper.ReturnText(_allItemTypes.ElementAt(elementNo), By.CssSelector("[data-test-field=\"itemType\"]"));
    public string ManufacturerDisplayed(int elementNo) => ActionsHelper.ReturnText(_allManufacturers.ElementAt(elementNo), By.CssSelector("[data-test-field=\"manufacturer\"]"));
    public void MoveDown() => _nameDisplayed.SendKeys(Keys.ArrowDown);
    public string NameDisplayedValue() => ActionsHelper.ReturnText(_nameDisplayed, By.CssSelector("[data-test-field=\"name\"]"), Times.ONE_SECOND);
    public void NameIsClickable() => WaitHelper.WaitUntilElementToBeClickable(_nameDisplayed);
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_noItemsMessage, By.Id("noItemsMessage"));
    public void SelectContentLanguage(string contentlanguage)
    {
      ClickContentLanguageDropdown();
      ActionsHelper.ClickSpecificRecord(_contentLanguageOption, contentlanguage, Times.MINUTE);
    }

    public void SelectFavoritesList(string listName)
    {
      ActionsHelper.ClickOnMatchingText(_allFavoritesListsNames.ElementAt(0), listName, _allFavoritesListsNames);
    }
    public void SelectIndustry(string industry) => _industryToSelect.First(x => x.Text == industry).Click();
    public string SizeDisplayed(int elementNo) => ActionsHelper.ReturnText(_allSizes.ElementAt(elementNo), By.CssSelector("[data-test-field=\"size\"]"));
    public string SourceDisplayed(int elementNo) => ActionsHelper.ReturnText(_allSources.ElementAt(elementNo), By.CssSelector("[data-test-field=\"source\"]"));
    public void WaitForCreateButtonToBeInvisibile() => ActionsHelper.IsElementInvisible(By.Id("createNewContact"), 300);
    public void WaitForFavoritesListsToBeVisible() => ActionsHelper.IsElementVisible(By.Id("Favorites Lists"), 300);
    public bool WaitForMyContentToBeVisibile() => ActionsHelper.IsElementVisible(By.Id("menuMyContent"), 300);
    public bool WaitForNoItemsToBeVisibile() => ActionsHelper.IsElementVisible(By.Id("noItemsMessage"), 50);
    public void WaitForSaveButtonToBeInvisibile() => ActionsHelper.IsElementInvisible(By.Id("createNewContact"), 300);
    public void WaitForYesDeleteButtonToBeInvisibile() => ActionsHelper.IsElementInvisible(By.Id("modalSubmit"), 300);  
  }
}
