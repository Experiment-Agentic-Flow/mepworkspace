import { createNewSite,deleteSite } from '../utils/create-edit-delete-sites-helper.util';
import { SitesPage } from '../pages/sitesPage';
import { SitesDetailsPage } from '../pages/sitesDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToSitesPage } from '../../common/utils/navigation-helper.util';
import { sitesData } from ' ../../../apps/hcui-e2e/test-data/sites-data/sites-data';

describe('Delete Sites Tests', () => {
  const sitesDetailsPage = new SitesDetailsPage();
  const sitesPage = new SitesPage();
  beforeAll(async done => {
    await login();
    await navigateToSitesPage();    
    await createNewSite(sitesData.addSiteDetails.siteName,sitesData.addSiteDetails.addrLine1, sitesData.addSiteDetails.addrLine2, sitesData.addSiteDetails.cityName, sitesData.addSiteDetails.stateName, sitesData.addSiteDetails.postalCode);
    done();
  });

  it('Test01 verify the first site from the list to use it for Delete test', async () => {
    expect(await sitesPage.isTableSitesDisplayed());
    expect(await sitesDetailsPage.getSiteFromTable(0)).toContain('01 SiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
  });

  it('Test02 Verify the Delete button is present', async () => {
    await sitesDetailsPage.clickFirstSite();
    expect(await sitesDetailsPage.isDeleteButtonDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getDeleteButtonText()).toEqual('Delete');
  });

  it('Test03 verify alert clicking on delete', async () => {
    await sitesDetailsPage.clickDeleteButton();
    expect(await sitesDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getAlertText()).toContain('Are you sure you want to delete this site?');
  });

  it('Test04 verify clicking cancel on confirmation popup', async () => {
    await sitesDetailsPage.cancelAlert();
    expect(await sitesDetailsPage.isDeleteButtonDisplayed()).toBe(true);
  });

  it('Test05 verify clicking on delete on confirmation popup', async () => {
    await sitesDetailsPage.clickDeleteButton();
    await sitesDetailsPage.acceptAlert();
    expect(await sitesDetailsPage.getSiteFromTable(0)).not.toContain('01 SiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
  });
});
