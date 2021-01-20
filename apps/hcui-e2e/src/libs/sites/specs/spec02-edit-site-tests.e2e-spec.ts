import { createNewSite, editSite, editMandatoryFieldForSite, cancelEditSite, deleteSite } from '../utils/create-edit-delete-sites-helper.util';
import { SitesPage } from '../pages/sitesPage';
import { SitesDetailsPage } from '../pages/sitesDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToSitesPage } from '../../common/utils/navigation-helper.util';
import { sitesData } from ' ../../../apps/hcui-e2e/test-data/sites-data/sites-data';

describe('Edit Sites Test', () => {
  const sitesDetailsPage = new SitesDetailsPage();
  const sitesPage = new SitesPage();
  const siteName = sitesData.editSiteDetails.siteName;
  const addrLine1 = sitesData.editSiteDetails.addrLine1;
  const addrLine2 = sitesData.editSiteDetails.addrLine2;
  const cityName = sitesData.editSiteDetails.cityName;
  const stateName = sitesData.editSiteDetails.stateName;
  const postalCode = sitesData.editSiteDetails.postalCode;
 // const countryName = sitesData.editSiteDetails.countryName;

  beforeAll(async done => {
    await login();
    await navigateToSitesPage();
    await createNewSite(sitesData.addSiteDetails.siteName,sitesData.addSiteDetails.addrLine1, sitesData.addSiteDetails.addrLine2, sitesData.addSiteDetails.cityName, sitesData.addSiteDetails.stateName, sitesData.addSiteDetails.postalCode);
    done();
  });

  it('Test01 verify the first site from the list', async () => {
    expect(await sitesPage.isTableSitesDisplayed());
    expect(await sitesDetailsPage.getSitesTableFirstItem()).toContain('01 SiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
  });

  it('Test02 ensure that clicking on one site leads to Edit site page', async () => {
    await sitesDetailsPage.clickFirstSite();
    expect(await sitesDetailsPage.isEditSiteTitleDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getEditSiteTitleText()).toEqual('Edit Site');
    await sitesDetailsPage.clickBackToSitesButton();     
  });

  it('Test03 ensure the Alert is opened when press Cancel button when edit a site', async () => {
    await cancelEditSite(siteName, addrLine1, addrLine1, cityName, stateName, postalCode);
    expect(await sitesDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getAlertText()).toContain('Are you sure you want to discard the changes?');
  });

  it('Test04 verify Cancel button when edit site - dismiss alert', async () => {
    await sitesDetailsPage.cancelAlert();
    expect(await sitesDetailsPage.isEditSiteTitleDisplayed());
  });

  it('Test05 verify Cancel button when edit site - accept alert', async () => {
    await sitesDetailsPage.clickCancelButton();
    await sitesDetailsPage.acceptAlert();
    expect(await sitesPage.isTableSitesDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getSitesTableFirstItem()).toContain('01 SiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
  });

  it('Test06 verify Edit of Mandatory field of the site', async () => {
    await editMandatoryFieldForSite(siteName);
    expect(await sitesPage.isTableSitesDisplayed());
    expect(await sitesDetailsPage.getSitesTableFirstItem()).toContain('01 EditedSiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
  });

  it('Test07 verify Edit for all fields of the contact', async () => {
    await editSite(siteName, addrLine1, addrLine2, cityName, stateName, postalCode);
    expect(await sitesPage.isTableSitesDisplayed());
    expect(await sitesDetailsPage.getSitesTableFirstItem()).toContain(
      '01 EditedSiteName EditedAddr1, EditedAddr2, EditedCity, EditedBrasov, EditedPO123, Argentina');
  });

  afterAll(async done => {
    await deleteSite();
    expect(await sitesDetailsPage.getSitesTableFirstItem()).not.toContain(
      '  01 SiteName Addr1, Addr2, City, Brasov, PO123, Argentina');
    done();
  });
});
