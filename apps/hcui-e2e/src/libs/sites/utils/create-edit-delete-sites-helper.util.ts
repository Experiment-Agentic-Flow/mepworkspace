import { SitesDetailsPage } from '../pages/sitesDetailsPage';
import { SitesPage } from '../pages/sitesPage';


export async function createNewSite(siteName: string, addrLine1: string, addrLine2: string, cityName: string, stateName: string, postalCode: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesPage.clickCreateNewButton();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.enterValueInAddrLine1Field(addrLine1);
    await sitesDetailsPage.enterValueInAddrLine2Field(addrLine2);
    await sitesDetailsPage.enterValueInCityField(cityName);
    await sitesDetailsPage.enterValueInStateField(stateName);
    await sitesDetailsPage.enterValueInPostalCodeField(postalCode);
    await sitesDetailsPage.clickDropdownCountry();
    await sitesDetailsPage.selectOneCountry();
    await sitesDetailsPage.clickSaveButton();     
}

export async function createSiteWithMandatoryField(siteName: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesPage.clickCreateNewButton();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.clickSaveButton();     
}

export async function cancelCreateNewSite(siteName: string, addrLine1: string, addrLine2: string, cityName: string, stateName: string, postalCode: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesPage.clickCreateNewButton();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.enterValueInAddrLine1Field(addrLine1);
    await sitesDetailsPage.enterValueInAddrLine2Field(addrLine2);
    await sitesDetailsPage.enterValueInCityField(cityName);
    await sitesDetailsPage.enterValueInStateField(stateName);
    await sitesDetailsPage.enterValueInPostalCodeField(postalCode);
    await sitesDetailsPage.clickDropdownCountry();
    await sitesDetailsPage.selectOneCountry();
    await sitesDetailsPage.clickCancelButton();     
}

export async function backToSitesWhileAddingSite(siteName: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesPage.clickCreateNewButton();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.clickBackToSitesButton();     
}

export async function editSite(siteName: string, addrLine1: string, addrLine2: string, cityName: string, stateName: string, postalCode: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesDetailsPage.clickFirstSite();
    await sitesDetailsPage.emptyAllForms();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.enterValueInAddrLine1Field(addrLine1);
    await sitesDetailsPage.enterValueInAddrLine2Field(addrLine2);
    await sitesDetailsPage.enterValueInCityField(cityName);
    await sitesDetailsPage.enterValueInStateField(stateName);
    await sitesDetailsPage.enterValueInPostalCodeField(postalCode);
    await sitesDetailsPage.clickDropdownCountry();
    await sitesDetailsPage.selectOtherCountry();
    await sitesDetailsPage.clickSaveButton();     
}

export async function editMandatoryFieldForSite(siteName: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesDetailsPage.clickFirstSite();
    await sitesDetailsPage.emptySiteNameForm();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.clickSaveButton();     
}

export async function cancelEditSite(siteName: string, addrLine1: string, addrLine2: string, cityName: string, stateName: string, postalCode: string) {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesPage.clickCreateNewButton();
    await sitesDetailsPage.enterValueInSiteNameField(siteName);
    await sitesDetailsPage.enterValueInAddrLine1Field(addrLine1);
    await sitesDetailsPage.enterValueInAddrLine2Field(addrLine2);
    await sitesDetailsPage.enterValueInCityField(cityName);
    await sitesDetailsPage.enterValueInStateField(stateName);
    await sitesDetailsPage.enterValueInPostalCodeField(postalCode);
   // await sitesDetailsPage.enterValueInCountryField(countryName);
    await sitesDetailsPage.clickDropdownCountry();
    await sitesDetailsPage.selectOneCountry();
    await sitesDetailsPage.clickCancelButton();     
}

export async function deleteSite() {
    const sitesPage = new SitesPage();
    const sitesDetailsPage = new SitesDetailsPage();
    await sitesDetailsPage.clickFirstSite();
    await sitesDetailsPage.clickDeleteButton();
    await sitesDetailsPage.isAlertDialogDisplayed();
    await sitesDetailsPage.acceptAlert();     
}


