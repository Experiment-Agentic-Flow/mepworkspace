import { browser, ElementFinder, element, by, protractor, promise } from 'protractor'
import { CommonModules } from '../pageModules/commonModules';
import { resolve } from 'url';
import { ContactsData } from "../testData/contactsData.json"

let commonModules = new CommonModules();
let contactsData = ContactsData;
let tmp1 = 0, tmp2 = 0;
let count1 = 0, count2 = 0;
let j = 0, k = 0;
let t1 = 0, t2 = 0;

export class ContactsPage {

    //Locators for elements in 'Contacts' and 'Create New Contact' Screens
    btCreateNew = element(by.id("createNewContact"));
    btSave = element(by.id("okContactButton"));
    btCancel = element(by.id("cancelContactButton"));
    btDelete = element(by.id("editContactDelete"));
    btReset = element(by.css("mep-edit-contact .col-auto .btn.btn-secondary"));
    icSearch = element(by.css(".input-group-prepend"));
    icGlobalSearch = element(by.id("layoutSearch"));
    txtSearch = element(by.css(".contacts-search input"));
    lsHeaderName = element.all(by.css(".dx-datagrid-text-content")).get(1);
    lsHeaderEmail = element.all(by.css(".dx-datagrid-text-content")).get(2);
    lsHeaderCompany = element.all(by.css(".dx-datagrid-text-content")).get(3);
    lsHeaderCreateNew = element(by.id('contactsPageTitle'));

    waitForTitleEnglish = element(by.id(`contacts-title`));
    waitForHeaderDutch = element(by.xpath("//h3[contains(text(),'" + contactsData.contactsHeaders.german + "')]"));
    waitForHeaderFrench = element(by.xpath("//h3[contains(text(),'" + contactsData.contactsHeaders.french + "')]"));

    tbContacts = element.all(by.className("dx-datagrid-table dx-datagrid-table-fixed"));
    tbContactsItems = element.all(by.className("dx-row dx-data-row dx-row-lines"));

    wfDetails = element(by.id("contactDetailsGroupTitle"));

    wfHeadersGen = element.all(by.css(".row.no-gutters .card-header")).get(0);
    wfHeadersCat = element.all(by.css(".row.no-gutters .card-header")).get(1);
    wfHeadersAdd = element.all(by.css(".row.no-gutters .card-header")).get(2);
    wfHeadersConDet = element.all(by.css(".row.no-gutters .card-header")).get(3);

    lbFirstName = element(by.xpath("//label[.='First Name']"));
    lbLastName = element(by.xpath("//label[.='Last Name *']"));
    lbEmail = element(by.xpath("//label[.='Email']"));
    lbCompany = element(by.xpath("//label[.='Company']"));

    formFirstName = element(by.css("[name='firstName']"));
    formLastName = element(by.css("[name='lastName']"));
    formEmail = element(by.css("[name='email']"));
    formCompany = element(by.css("[name='company']"));

    txtFirstName = element(by.id("editContactFirstName"));
    txtLastName = element(by.id("editContactLastName"));
	txtEmail = element(by.id("editContactEmail"));
    txtCompanyName = element(by.id("editContactCompanyName1"));
    txtName = element(by.id("editContactName"));

    msInvalidFeedback = element(by.css(".invalid-feedback"));
    mgFeedbackLname = element.all(by.css(".invalid-feedback")).get(0);
    mgFeedbackCmp = element.all(by.css(".invalid-feedback")).get(1);

    btDeleteAddress = element.all(by.css("button.btn.btn-danger"));

    listDiv = element(by.css(".list-group.w-100"));
    lsContacts = element.all(by.css(".list-group-item"));
    lsCompanyName = element.all(by.xpath("//li[contains(@class,'list-group-item')]//a"));

    icLastname = element.all(by.css(".fa-user"));

    deleteIconsList = element.all(by.xpath("//li//button[contains(@class,'btn btn-danger btn-sm')]"));

    //editAddress = element.all(by.css("li.list-group-item edit-address"));
    //editConnection = element.all(by.css("li.list-group-item edit-connection"));

    editAddress = element.all(by.css("li.list-group-item mep-edit-address"));
    editConnection = element.all(by.css("li.list-group-item mep-edit-connection"));

    lbJobContract = element(by.css("mep-edit-contact .col-form-label"));
    txtJobContract = element(by.css("mep-edit-contact .completer-holder input"));
    jobcontractSearchIcon = element(by.css("mep-edit-contact .btn-primary.btn .fas.fa-search"));
    lsFirstContactInList = element(by.css("mep-contacts a[href='javascript:;']"));
    txtEmptyGridMsg = element(by.css("mep-edit-contact-invoices h5"));


    //Methods to perform operations on web elements
    clickCreateNew(): void {
        browser.sleep(1000);
        this.btCreateNew.click();
    }

    clickSave(): void {
        this.btSave.click();
    }

    clickCancel(): void {
        this.btCancel.click();
    }

    clickDelete(): void {
        this.btDelete.click();
    }

    enterFirstName(val): void {
        this.txtFirstName.clear();
        this.txtFirstName.sendKeys(val);
    }

    enterLastName(val): void {
        this.txtLastName.clear();
        this.txtLastName.sendKeys(val);
    }
	
    enterEmail(val): void {
        this.txtEmail.clear();
        this.txtEmail.sendKeys(val);
    }	

    enterCompanyName(val): void {
        this.txtCompanyName.clear();
        this.txtCompanyName.sendKeys(val);
    }


    //Method to enter details in respective fields
    enterDetails(elementIdentifier, value, index): void {
        elementIdentifier.get(index).clear();
        elementIdentifier.get(index).sendKeys(value);
    }

    //Method to scroll through list of contacts and click on the required contact name
    clickContacts(cmpName): any {
        browser.sleep(1000);
        let ele = this.lsCompanyName;
        tmp2 = tmp1;
        return ele.count().then(cnt => {
            tmp1 = cnt;
            this.getAllTexts().then(flag => {
                let chkFlg1 = flag.includes(cmpName);
                if (chkFlg1) {
                    tmp1 = 0;
                    tmp2 = 0;
                    this.checkContacts(cmpName).click();
                    browser.sleep(5000);
                }
                else {
                    if (tmp1 != tmp2) {
                        commonModules.pageScrollBottom();
                        browser.sleep(5000);
                        this.clickContacts(cmpName);
                    }
                }
            });
        }).then(function () {
            return tmp1;
        });
    }

    //Method to fetch texts from columns in list
    getAllTexts(): any {
        browser.sleep(1000);
        let ele = this.lsCompanyName;
        let txts = [];
        return ele.isPresent().then((token) => {
            if (token) {
                return ele.each(function (item) {
                    return item.getText().then(function (txt) {
                        txts.push(txt);
                    });
                }).then(function () {
                    return txts;
                });
            }
            else {
                return txts;
            }
        });
    }

    //Method to add new contacts
    addContact(fName, lName, eMail, cmpName): any {
        browser.sleep(1000);
        this.clickCreateNew();
        if (fName) {
            this.enterFirstName(fName);
        }
        if (lName) {
            this.enterLastName(lName);
        }
		if (eMail) {
            this.enterEmail(eMail);
        }
        if (cmpName) {
            this.enterCompanyName(cmpName);
        }
        }
//        if (addresses.length > 0) {
//            for (let i = 0; i < addresses.length; i++) {
//                browser.sleep(1000);
//                this.clickAddAddress();
//                commonModules.pageScrollDown(0, 200);
//                if (addresses[i].type) {
//                    if (addresses[i].type == "Home") {
//                        this.clickTypeHome(i);
//                    }
//                    else if (addresses[i].type == "Office") {
//                        this.clickTypeOffice(i);
//                    }
//                }
//                if (addresses[i].country) {
//                    if (addresses[i].country == "United Kingdom") {
//                        this.clickCountryUk(i);
//                        this.enterAddressLine1(addresses[i].ukaddress1, i);
//                        this.enterAddressLine2(addresses[i].ukaddress2, i);
//                        this.enterAddressTown(addresses[i].uktown, i);
//                        this.enterUkPostcode(addresses[i].ukpostcode, i);
//                    }
//                    else if (addresses[i].country == "Switzerland") {
//                        this.clickCountrySwitzer(i);
//                        this.enterCareof(addresses[i].scareof, i);
//                        this.enterPoBox(addresses[i].spo, i);
//                        this.enterStreet(addresses[i].sstreet, i);
//                        this.enterHouseno(addresses[i].shouseno, i);
//                        this.enterSwizzPostcode(addresses[i].spostcode, i);
//                        this.enterCity(addresses[i].scity, i);
//                        this.enterRegion(addresses[i].sregion, i);
//                    }
//                }
//               commonModules.pageScrollTop();
//            }
//        }


    //Method to get index number of particular contact
    getIndexToUpdate(contactName): any {
        browser.sleep(1000);
        let ele = this.lsCompanyName;
        return new Promise<number>((resolve, reject) => {
            ele.each((element, index) => {
                return element.getText().then((txt) => {
                    if (txt == contactName) {
                        resolve(index);
                    }
                });
            });
        });
    }

    //Method to verify added/updated contact company name,address and category in the list
    checkLabels(index, ic, cmpName, address): any {
        var ele = this.lsContacts;
        var ele1 = ele.get(index).element(by.css(".list-group-item a"));
        var ele2 = ele.get(index).all(by.css(".list-group-item label"));
        if (ic == 1) {
            let tmp = ele.get(index).element(by.css(".fa-hotel"));
            expect(tmp.isDisplayed()).toBeTruthy();
        }
        else if (ic == 2) {
            let tmp = ele.get(index).element(by.css(".fa-user"));
            expect(tmp.isDisplayed()).toBeTruthy();
        }
        expect(ele1.getText()).toContain(cmpName);
        expect(ele2.get(0).getText()).toContain(address);
        //expect(ele2.get(1).getText()).toContain(category);
    }


    //Method to choose contacts from the list
    checkContacts = (conName: string) => {
        return element(by.xpath("//a[text()=' " + conName + " ']"));
    }

    //Method to modify contact general details
    modifyGeneralDetails(index, fName, lName, eMail, cmpName, desc): void {
        browser.sleep(1000);
        this.clickContacts(cmpName);
        if (fName) {
            this.enterFirstName(fName);
        }
        if (lName) {
            this.enterLastName(lName);
        }
        if (eMail) {
            this.enterEmail(eMail);
        }
        if (cmpName) {
            this.enterCompanyName(cmpName);
        }
        this.clickSave();
    }

    //Method to delete salutation/categories/connection type used against a transaction in the system
    deleteSettings(index, txt): any {
        browser.sleep(1000);
        let ele = this.deleteIconsList;
        ele.get(index).click();
        var EC = protractor.ExpectedConditions;
        browser.wait(EC.alertIsPresent(), 10000);
        let alert = browser.switchTo().alert();
        alert.accept();
        browser.wait(EC.alertIsPresent(), 10000);
        let alert1 = browser.switchTo().alert();
        alert1.getText().then(function (alertTxt) {
            expect(alertTxt).toContain("The selected " + txt + " cannot be deleted because it has been selected against a transaction in the system.");
            alert1.accept();
        });
    }

    //Method to Select a Company from Contacts screen using Search
    selectCompanyFromContacts(cmpName): any {
        browser.sleep(1000);
        let companyName = cmpName;
        this.txtSearch.clear();
        this.txtSearch.sendKeys(companyName);
        browser.sleep(2000);
        this.lsFirstContactInList.click();
    }
}




