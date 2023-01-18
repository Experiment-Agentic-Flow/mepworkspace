using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.Contacts
{
  [Binding]
  public class ContactsPage : BasePageModel
  {
    public ContactsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // By Locators

    private By _byAddressLine1Textbox = By.Name("addressLine1");
    private By _byAddressLine2Textbox = By.Name("addressLine2");
    private By _byCancelDeleteButton = By.Id("modalCancel");
    private By _byCityTextbox = By.Name("city");
    private By _byCompanyTextbox = By.Name("company");
    private By _byCreateContact = By.Id("sidePanelButton");
    private By _byEmailTextbox = By.Name("email");
    private By _byFirstNameTextbox = By.Name("firstName");
    private By _byLastNameTextbox = By.Name("lastName");
    private By _byMenuContacts = By.Id("menuContacts");
    private By _byNoItemsMessage = By.Id("noItemsMessage");
    private By _bySaveButton = By.Id("createNewContact");
    private By _byStateProvinceRegionTextbox = By.Name("stateProvince");
    private By _byTelephoneNumberTextbox = By.Name("phoneNumber");
    private By _byZipPostalCodeTextbox = By.Name("postalCode");

    // Elements

    private IReadOnlyCollection<IWebElement> _allContactNames => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));   
    private IWebElement _cancelEditButton => WebDriver.FindElement(By.Id("cancelCreateNewContact"));    
    private IWebElement _companylDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"company\"]"));    
    private IWebElement _countryDropdownArrow => WebDriver.FindElement(By.ClassName("ng-arrow-wrapper"));    
    private IReadOnlyCollection<IWebElement> _countryToSelect => WebDriver.FindElements(By.ClassName("country-dropdown"));
    private IWebElement _createButton => WebDriver.FindElement(By.Id("createNewContact"));
    private IWebElement _createContactButton => WebDriver.FindElement(_byCreateContact);
    private IWebElement _deleteButton => WebDriver.FindElement(By.Id("deleteContact"));
    private IWebElement _editButton => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _emailDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"email\"]"));    
    private IWebElement _menuContacts => WebDriver.FindElement(_byMenuContacts);
    private IWebElement _menuProjects => WebDriver.FindElement(By.Id("menuProjects"));
    private IWebElement _nameDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"name\"]"));
    private IWebElement _noItemsMessage => WebDriver.FindElement(_byNoItemsMessage);
    private IWebElement _saveButton => WebDriver.FindElement(_bySaveButton);   
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.Id("modalSubmit"));    

    // methods

    public void ClickCancelDeleteButton() => ActionsHelper.Click(_byCancelDeleteButton);
    public void ClickCancelEditButton() => ActionsHelper.Click(_cancelEditButton);    
    public void ClickCountryDropdownArrow() => ActionsHelper.Click(_countryDropdownArrow);
    public void ClickCreateButton() => ActionsHelper.Click(_createButton);
    public void ClickCreateContactButton() => ActionsHelper.Click(_createContactButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_deleteButton);
    public void ClickEditButton() => ActionsHelper.Click(_editButton);
    public void ClickFirstContactName() => ActionsHelper.Click(_allContactNames.ElementAt(0));
    public void ClickMenuContacts() => ActionsHelper.Click(_menuContacts);
    public void ClickMenuProjects() => ActionsHelper.Click(_menuProjects);
    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);
    public void ClickYesDeleteButton() => ActionsHelper.Click(_yesDeleteButton);
    public string CompanyDisplayedValue() => ActionsHelper.ReturnText(_companylDisplayed, By.CssSelector("[data-test-field=\"company\"]"));
    public int CountOfAllContactsDisplayed() => ActionsHelper.ReturnCount(_allContactNames, By.CssSelector("[data-test-field=\"name\"]"), Times.THIRTY_SECONDS);
    public string EmailDisplayedValue() => ActionsHelper.ReturnText(_emailDisplayed, By.CssSelector("[data-test-field=\"email\"]"));
    public void EnterAddressLine1(string addressLine1)
    {      
      ActionsHelper.Clear(_byAddressLine1Textbox);
      ActionsHelper.SendKeys(_byAddressLine1Textbox, addressLine1);   
    }
    public void EnterAddressLine2(string addressLine2)
    {      
      ActionsHelper.Clear(_byAddressLine2Textbox);
      ActionsHelper.SendKeys(_byAddressLine2Textbox, addressLine2);      
    }
    public void EnterCity(string city)
    {      
      ActionsHelper.Clear(_byCityTextbox);
      ActionsHelper.SendKeys(_byCityTextbox, city);      
    }
    public void EnterCompany(string company)
    {    
      ActionsHelper.Clear(_byCompanyTextbox);
      ActionsHelper.SendKeys(_byCompanyTextbox, company);      
    }
    public void EnterEmail(string email)
    {     
      ActionsHelper.Clear(_byEmailTextbox);
      ActionsHelper.SendKeys(_byEmailTextbox, email);      
    }
    public void EnterFirstName(string firstName)
    {      
      ActionsHelper.Clear(_byFirstNameTextbox);
      ActionsHelper.SendKeys(_byFirstNameTextbox, firstName);     
    }
    public void EnterLastName(string lastName)
    {     
      ActionsHelper.Clear(_byLastNameTextbox);
      ActionsHelper.SendKeys(_byLastNameTextbox, lastName);    
    }
    public void EnterStateProvinceRegion(string stateProvinceRegion)
    {      
      ActionsHelper.Clear(_byStateProvinceRegionTextbox);
      ActionsHelper.SendKeys(_byStateProvinceRegionTextbox, stateProvinceRegion);      
    }
    public void EnterTelephoneNumber(string telephoneNumber)
    {    
      ActionsHelper.Clear(_byTelephoneNumberTextbox);
      ActionsHelper.SendKeys(_byTelephoneNumberTextbox, telephoneNumber);      
    }
    public void EnterZipPostalCode(string zipPostalCode)
    {      
      ActionsHelper.Clear(_byZipPostalCodeTextbox);
      ActionsHelper.SendKeys(_byZipPostalCodeTextbox, zipPostalCode);      
    }
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_noItemsMessage, _byNoItemsMessage);
    public void SelectCountry(string country) => ActionsHelper.ClickSpecificRecord(_countryToSelect, country);
    public void WaitForCreateButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(_bySaveButton);
    public bool WaitForNoItemsToBeVisibile() => ActionsHelper.IsElementVisible(_byNoItemsMessage, Times.ONE_SECOND);
    public void WaitForSaveButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(_bySaveButton);
    public void WaitForYesDeleteButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(By.Id("modalSubmit"));
    public string NameDisplayedValue()
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-field=\"name\"]"));
      return ActionsHelper.ReturnText(_nameDisplayed, By.CssSelector("[data-test-field=\"name\"]"));
    }
    public void WaitForCreateContactToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateContact);
    public void WaitForMenuContactsIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byMenuContacts);
  }
}
