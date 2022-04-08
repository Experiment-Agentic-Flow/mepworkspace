using hcui_e2e.Pages.Contacts;
using MEP.automation.core;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Threading;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helper.Contacts
{
  [Binding]
  public class ContactHelper
  {
    WebDriverManager _webDriverManager;
    WaitHelper waitHelper;
    public ContactHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      waitHelper = new WaitHelper(_webDriverManager);
    }
    public void CreateContact()
    {
      Contacts contacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"Contacts.json"))[0];
      ContactsPage contactsPage = new ContactsPage(_webDriverManager);
      waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      contactsPage.ClickMenuContacts();
      waitHelper.WaitUntilUrlContains("contacts", Times.MINUTE);
      contactsPage.ClickCreateContactButton();
      contactsPage.EnterFirstName(contacts.FirstName);
      contactsPage.EnterLastName(contacts.LastName);
      contactsPage.EnterEmail(contacts.Email);
      contactsPage.EnterTelephoneNumber(contacts.TelephoneNumber);
      contactsPage.EnterCompany(contacts.Company);
      contactsPage.EnterAddressLine1(contacts.AddressLine1);
      contactsPage.EnterAddressLine2(contacts.AddressLine2);
      contactsPage.EnterCity(contacts.City);
      contactsPage.EnterStateProvinceRegion(contacts.StateProvinceRegion);
      contactsPage.EnterZipPostalCode(contacts.ZipPostalCode);
      contactsPage.ClickCountryDropdownArrow();
      contactsPage.SelectCountry(contacts.Country);
      contactsPage.ClickCreateButton();
      contactsPage.WaitForCreateButtonToBeInvisibile();
    }

    public void DeleteAllContacts()
    {
      ContactsPage contactsPage = new ContactsPage(_webDriverManager);
      var count = contactsPage.CountOfAllContactsDisplayed();
      for (int i = 0; i < count; i++)
      {
        contactsPage.ClickFirstContactName();
        contactsPage.ClickDeleteButton();
        contactsPage.ClickYesDeleteButton();
        Thread.Sleep(Times.ONE_HUNDRED_MS);
      }
    }
    public void UpdateContact()
    {
      Contacts updatedContacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"Contacts.json"))[1];
      ContactsPage contactsPage = new ContactsPage(_webDriverManager);
      contactsPage.ClickMenuProjects();
      waitHelper.WaitUntilUrlContains("projects", Times.MINUTE);
      contactsPage.ClickMenuContacts();
      waitHelper.WaitUntilUrlContains("contacts", Times.MINUTE);
      contactsPage.ClickFirstContactName();
      contactsPage.ClickEditButton();
      contactsPage.EnterFirstName(updatedContacts.FirstName);
      contactsPage.EnterLastName(updatedContacts.LastName);
      contactsPage.EnterEmail(updatedContacts.Email);
      contactsPage.EnterTelephoneNumber(updatedContacts.TelephoneNumber);
      contactsPage.EnterCompany(updatedContacts.Company);
      contactsPage.EnterAddressLine1(updatedContacts.AddressLine1);
      contactsPage.EnterAddressLine2(updatedContacts.AddressLine2);
      contactsPage.EnterCity(updatedContacts.City);
      contactsPage.EnterStateProvinceRegion(updatedContacts.StateProvinceRegion);
      contactsPage.EnterZipPostalCode(updatedContacts.ZipPostalCode);
      contactsPage.ClickCountryDropdownArrow();
      contactsPage.SelectCountry(updatedContacts.Country);
      contactsPage.ClickSaveButton();
      contactsPage.WaitForSaveButtonToBeInvisibile();
    }
  }
}
