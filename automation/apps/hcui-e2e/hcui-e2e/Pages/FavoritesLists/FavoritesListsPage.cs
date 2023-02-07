using MEP.automation.core;
using MEP.automation.core.Helpers;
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
    public FavoritesListsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // By elements
    private By _byBigBlueSpinner = By.CssSelector("[style=\"height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byBigOrangerSpinner = By.CssSelector("[style=\"max-height: 96px; max-width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byCatalogNumber = By.CssSelector("[data-test-field=\"catalogNumber\"]");
    private By _byClosePanel = By.Id("closePanel");
    private By _byContentSources = By.Id("content-sources");
    private By _byAddItemsButton = By.Id("createFavoriteItem");
    private By _byContentLanguage = By.CssSelector("div[class^='ng-option']");
    private By _byCreateListButton = By.Id("createFavoriteList");
    private By _byCreateNewContact = By.Id("createNewContact");
    private By _byDeleteFavoriteItem = By.Id("deleteFavoriteItem");
    private By _byDeleteFavoriteList = By.Id("deleteFavoriteList"); 
    private By _byDescription = By.CssSelector("[data-test-field=\"description\"]");
    private By _byEditButton = By.Id("editButton");
    private By _byFavouriteContentLanguageSelect = By.Id("favouriteContentLanguageSelect");
    private By _byFavouriteIndustrySelect = By.Id("favouriteIndustrySelect");    
    private By _byFavouriteNameInput = By.Name("favouriteNameInput");
    private By _byFavoritesLists = By.Id("Favorites Lists");
    private By _byHeaderName = By.CssSelector("[data-test-header=\"name\"]");
    private By _byIndustry = By.CssSelector("[data-test-field=\"industry\"]");
    private By _byIndustryDropdownArrow = By.ClassName("ng-arrow-wrapper")
    private By _byItemLibrary = By.Id("Item Library");
    private By _byItemType = By.CssSelector("[data-test-field=\"itemType\"]");
    private By _byManufacturer = By.CssSelector("[data-test-field=\"manufacturer\"]");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byMenuProjects = By.Id("menuProjects");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit =  By.Id("modalSubmit");
    private By _byName = By.CssSelector("[data-test-field=\"name\"]");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySize = By.CssSelector("[data-test-field=\"size\"]");
    private By _bySource = By.CssSelector("[data-test-field=\"source\"]");
    private By _byTinyBlueSpinner = By.CssSelector("[style=\"height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;\"]");
    private By _byUniqueWarningMessage = By.CssSelector("[class=\"text-danger\"]");

    // IWebElement
    private IWebElement _addItemsButton => WebDriver.FindElement(_byAddItemsButton);
    private IWebElement _cancelButton => WebDriver.FindElement(_byModalCancel);
    private IWebElement _contentLanguageDropdown => WebDriver.FindElement(_byFavouriteContentLanguageSelect);
    private IWebElement _createButton => WebDriver.FindElement(_byModalSubmit);
    private IWebElement _createListButton => WebDriver.FindElement(_byCreateListButton);
    private IWebElement _deleteFavoriteItem => WebDriver.FindElement(_byDeleteFavoriteItem);
    private IWebElement _deleteFavoriteList => WebDriver.FindElement(_byDeleteFavoriteList);
    private IWebElement _editButton => WebDriver.FindElement(_byEditButton);
    private IWebElement _favoritesLists => WebDriver.FindElement(_byFavoritesLists);
    private IWebElement _favoritesListsLink => WebDriver.FindElement(_byFavoritesLists);
    private IWebElement _industryDisplayed => WebDriver.FindElement(_byIndustry);
    private IWebElement _industryDropdownArrow => WebDriver.FindElement(By.ClassName("ng-arrow-wrapper"));
    private IWebElement _industrySelect => WebDriver.FindElement(_byFavouriteIndustrySelect);
    private IWebElement _itemLibraryLink => WebDriver.FindElement(_byItemLibrary);
    private IWebElement _languageSelect => WebDriver.FindElement(_byFavouriteContentLanguageSelect);
    private IWebElement _menuMyContent => WebDriver.FindElement(_byMenuMyContent);
    private IWebElement _menuProjects => WebDriver.FindElement(_byMenuProjects);
    private IWebElement _modalSubmit => WebDriver.FindElement(_byModalSubmit);
    private IWebElement _nameDisplayed => WebDriver.FindElement(_byName);
    private IWebElement _nameTextbox => WebDriver.FindElement(_byFavouriteNameInput);
    private IWebElement _noItemsMessage => WebDriver.FindElement(_byNoItemsMessage);
    private IWebElement _saveButton => WebDriver.FindElement(_byModalSubmit);
    private IWebElement _uniqueWarningMessage => WebDriver.FindElement(_byUniqueWarningMessage);
    private IWebElement _yesDeleteButton => WebDriver.FindElement(_byModalSubmit);

    // IReadOnlyCollection
    private IReadOnlyCollection<IWebElement> _allCatalogNumbers => WebDriver.FindElements(_byCatalogNumber);
    private IReadOnlyCollection<IWebElement> _allDescriptions => WebDriver.FindElements(_byDescription);
    private IReadOnlyCollection<IWebElement> _allFavoritesListsNames => WebDriver.FindElements(_byName);
    private IReadOnlyCollection<IWebElement> _allItemTypes => WebDriver.FindElements(_byItemType);
    private IReadOnlyCollection<IWebElement> _allManufacturers => WebDriver.FindElements(_byManufacturer);
    private IReadOnlyCollection<IWebElement> _allNameDisplayed => WebDriver.FindElements(_byName);
    private IReadOnlyCollection<IWebElement> _allSizes => WebDriver.FindElements(_bySize);
    private IReadOnlyCollection<IWebElement> _allSources => WebDriver.FindElements(_bySource);
    private IReadOnlyCollection<IWebElement> _contentLanguageOption => WebDriver.FindElements(By.CssSelector("div[class^='ng-option']"));    
    private IReadOnlyCollection<IWebElement> _industryToSelect => WebDriver.FindElements(By.ClassName("ng-option-label"));
    // Methods
    public string CatalogNumberDisplayed(int elementNo) => ActionsHelper.ReturnText(_allCatalogNumbers.ElementAt(elementNo), _byCatalogNumber);
    public void ClearName()
    {
      ActionsHelper.DoubleClick(_byFavouriteNameInput);
      _nameTextbox.SendKeys(Keys.Delete);
    }
    public void ClickAddItemsButton() => ActionsHelper.Click(_byAddItemsButton);
    public void ClickCancelButton() => ActionsHelper.Click(_byModalCancel);
    public void ClickContentLanguageDropdown() => ActionsHelper.Click(_byFavouriteContentLanguageSelect);
    public void ClickCreateButton() => ActionsHelper.Click(_byModalSubmit);
    public void ClickCreateListButton() => ActionsHelper.Click(_byCreateListButton);
    public void ClickDeleteFavouriteItemButton() => ActionsHelper.Click(_byDeleteFavoriteItem);
    public void ClickDeleteFavouriteListButton() => ActionsHelper.Click(_byDeleteFavoriteList);
    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);
    public void ClickEditedTitleName(string title)
    {
      // comment this please
      //     IWebElement _titleName = WebDriver.FindElement(By.CssSelector("[title=\"" + title + "\"]"));
      //   ActionsHelper.Click(_titleName);
         ActionsHelper.Click(By.CssSelector("[title=\"" + title + "\"]"));

    }
  // public void ClickFavoriteItemAt(int elementNo) => ActionsHelper.DoubleClick(_allCatalogNumbers.ElementAt(elementNo), _byCatalogNumber);
    public void ClickFavoriteItemAt(int index) => ActionsHelper.DoubleClick(_byCatalogNumber, index);


    public void ClickFavoritesListsLink() 
    {
      WaitForBigBlueSpinnerSpinnerToBeInvisible();
      WaitForBigOrangerSpinnerSpinnerToBeInvisible();
      WaitHelper.WaitUntilElementExists(_byFavoritesLists);
      ActionsHelper.MoveToElement(_byFavoritesLists);
//dj      NavigationHelper.ClickOnNavigationLink(_favoritesLists);
      NavigationHelper.ClickOnNavigationLink(_byFavoritesLists);

      WaitForBigBlueSpinnerSpinnerToBeInvisible();
      WaitForBigOrangerSpinnerSpinnerToBeInvisible();
      WaitHelper.WaitUntilUrlContains("favorites");
    }
   // public void ClickFirstInFavoritesList() => ActionsHelper.Click(_allCatalogNumbers.ElementAt(0));
    public void ClickFirstInFavoritesList() => ActionsHelper.Click(_byCatalogNumber, 0);
  //  public void ClickFirstList() => ActionsHelper.Click(_allFavoritesListsNames.ElementAt(0));
    public void ClickFirstList() => ActionsHelper.Click(_byFavoritesLists, 0);
    public void ClickFavoritesLists() => ActionsHelper.Click(_byFavoritesLists);
 //   public void ClickIndustryDropdownArrow() => ActionsHelper.Click(_industryDropdownArrow);
    public void ClickIndustryDropdownArrow() => ActionsHelper.Click(_byIndustryDropdownArrow);
    //  public void ClickIndustySelect() => ActionsHelper.Click(_industrySelect)
    public void ClickIndustySelect() => ActionsHelper.Click(_byFavouriteIndustrySelect);
    
    //  public void ClickItemLibraryLink() => ActionsHelper.Click(_itemLibraryLink);
    public void ClickItemLibraryLink() => ActionsHelper.Click(_byItemLibrary);

  //  public void ClickLanguageSelect() => ActionsHelper.Click(_languageSelect);

    public void ClickLanguageSelect() => ActionsHelper.Click(_byFavouriteContentLanguageSelect);
    public void ClickLastList() => ActionsHelper.Click(_allFavoritesListsNames.ElementAt(CountOfAllListsDisplayed()));
    public void ClickListAt(int elementNo) => ActionsHelper.DoubleClick(_allFavoritesListsNames.ElementAt(elementNo), _byName);
    public void ClickMenuMyContent() =>  ActionsHelper.Click(_byMenuMyContent);
    public void ClickMenuProjects() => ActionsHelper.Click(_byMenuProjects);
    public void ClickModalSubmit() => ActionsHelper.Click(_byModalSubmit);
    public void ClickNameDisplayed(int i)
    {
      Actions actions = new Actions(WebDriver);
      //   ActionsHelper.Click(_allNameDisplayed.ElementAt(i));
      ActionsHelper.Click(_byName, i);
      actions.SendKeys(Keys.ArrowDown).Perform();
    }
    public void ClickSaveButton() => ActionsHelper.Click(_byModalSubmit);
    public void ClickTitleName(string title)
    {
      IWebElement _titleName = WebDriver.FindElement(By.CssSelector("[title=\"" + title + "\"]"));
      ActionsHelper.Click(_titleName);
    }
    public void ClickYesDeleteButton() => ActionsHelper.Click(_byModalSubmit);    
    public int CountOfAllFavoritesListsDisplayed() => _allFavoritesListsNames.Count;
    public int CountOfAllListsDisplayed() => _allFavoritesListsNames.Count;
    public int CountNameDisplayed() => ActionsHelper.ReturnCount(_allNameDisplayed, _byName, 300);
    public string DescriptionDisplayed(int elementNo) => ActionsHelper.ReturnText(_allDescriptions.ElementAt(elementNo), _byDescription);
    public void DoubleClickListAt(int elementNo) => ActionsHelper.DoubleClick(_allFavoritesListsNames.ElementAt(elementNo), _byName);

    public void DoubleClickTitleName(string title)
    {
      IWebElement _titleName = WebDriver.FindElement(By.CssSelector("[title=\"" + title + "\"]"));
      //    ActionsHelper.DoubleClick(_titleName, By.CssSelector("[title=\"" + title + "\"]"));
      ActionsHelper.DoubleClick(By.CssSelector("[title=\"" + title + "\"]"));

    }
    public void EnterName(string listName) => ActionsHelper.SendKeys(_byFavouriteNameInput, listName);
    public void EnterUpdatedName(string listName) => ActionsHelper.ClearAndSendKeys(_nameTextbox, listName);
    public string IndustryDisplayed() => ActionsHelper.ReturnText(_industryDisplayed, _byIndustry);
    public bool IsCreateButtonEnabled() => ActionsHelper.IsElementEnabled(_modalSubmit, 10);
    public bool IsSaveButtonEnabled() => ActionsHelper.IsElementEnabled(_modalSubmit, 10);
    public bool IsUniqueWarningMessageDisplayed() => ActionsHelper.IsElementVisible(_byUniqueWarningMessage, 10);

    public string ItemTypeDisplayed(int elementNo) => ActionsHelper.ReturnText(_allItemTypes.ElementAt(elementNo), _byItemType);
    public string ManufacturerDisplayed(int elementNo) => ActionsHelper.ReturnText(_allManufacturers.ElementAt(elementNo), _byManufacturer);
    public void MoveDown() => _nameDisplayed.SendKeys(Keys.ArrowDown);
    public string NameDisplayedAt(int elementNo) => ActionsHelper.ReturnText(_allFavoritesListsNames.ElementAt(elementNo), _byName, 100);
    public string NameDisplayedValue() => ActionsHelper.ReturnText(_nameDisplayed, _byName,100);
 //   public void NameIsClickable() => WaitHelper.WaitUntilElementToBeClickable(_nameDisplayed);
    public void NameIsClickable() => WaitHelper.WaitUntilElementIsClickable(_byName);
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_noItemsMessage, _byNoItemsMessage);
    public void SelectContentLanguage(string contentlanguage)
    {
      ClickContentLanguageDropdown();
      ActionsHelper.ClickSpecificRecord(_contentLanguageOption, contentlanguage);
    }
    public void SelectFavoritesList(string listName) =>   ActionsHelper.ClickOnMatchingText(_allFavoritesListsNames.ElementAt(0), listName, _allFavoritesListsNames);
    public void SelectIndustry(string industry) => _industryToSelect.First(x => x.Text == industry).Click();
    public string SizeDisplayed(int elementNo) => ActionsHelper.ReturnText(_allSizes.ElementAt(elementNo), _bySize);
    public string SourceDisplayed(int elementNo) => ActionsHelper.ReturnText(_allSources.ElementAt(elementNo), _bySource );
    public void WaitForCancelButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalCancel);
    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalCancel);
    public void WaitForClosePanelToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byClosePanel);    
    public void WaitForContentSourcesToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byContentSources);
    
    public void WaitForEditedTitleNameToBeVisible(string title)
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[title=\"" + title + "\"]"));
    }
    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);    
    public void WaitForBigOrangerSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigOrangerSpinner);   
    public void WaitForFavoritesListsToBeDisplayed() => WaitHelper.WaitUntilElementIsClickable(_byFavoritesLists);    
    public void WaitForFavoritesListToExist() => WaitHelper.WaitUntilElementExists(_byFavoritesLists);    
    public void WaitForFavoritesListsToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoritesLists);    
    public void WaitForFavoritesNameInputToBeVisible() => WaitHelper.WaitUntilElementIsVisible((_byFavouriteNameInput));    
    public void WaitForHeaderNameToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byHeaderName);    
    public void WaitForModalSubmitToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalSubmit);    
    public void WaitForMyContentToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byMenuMyContent);
    //public void WaitForNameToBeClickable(int elementNo) => WaitHelper.WaitUntilElementToBeClickable(_allNameDisplayed.ElementAt(elementNo));
    public void WaitForNameToBeClickable(int elementNo) => WaitHelper.WaitUntilElementIsClickable(_byName, elementNo);

//    public void WaitForNameToBeVisible(int elementNo) => WaitHelper.WaitUntilElementToBeClickable(_allFavoritesListsNames.ElementAt(elementNo));
    public void WaitForNameToBeVisible(int elementNo) => WaitHelper.WaitUntilElementIsClickable(_byName, elementNo);

    public void WaitForNameToExist() => WaitHelper.WaitUntilElementExists(_byName);    
    public void WaitForNoItemsToBeVisibile() => WaitHelper.WaitUntilElementIsVisible(_byNoItemsMessage, 50);    
    public void WaitForSaveButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(_byCreateNewContact, 300);    
    public void WaitForTinyBlueSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byTinyBlueSpinner);
    
    public void WaitForTitleNameToBeVisible(string title)
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[title=\"" + title + "\"]"));
    }
    public void WaitForYesDeleteButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(_byModalSubmit, 300);   
    public void WaitCatalogNumberExists() => WaitHelper.WaitUntilElementExists(_byCatalogNumber);    
    public void WaitNameVisible(int elementNo) => WaitHelper.WaitUntilElementExists((By)_allCatalogNumbers.ElementAt(1));    
    public void WaitUntilNoItemsMessageIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byNoItemsMessage);    
  }
}
