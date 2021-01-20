import { createNewSite, cancelCreateNewSite, createSiteWithMandatoryField, deleteSite, backToSitesWhileAddingSite } from '../utils/create-edit-delete-sites-helper.util';
import { SitesPage } from '../pages/sitesPage';
import { SitesDetailsPage } from '../pages/sitesDetailsPage';
import { login } from '../../authenticate/utils/login-helper.util';
import { navigateToSitesPage } from '../../common/utils/navigation-helper.util';
import { sitesData } from ' ../../../apps/hcui-e2e/test-data/sites-data/sites-data';

describe('Add SitesTests', () => {
  const sitesDetailsPage = new SitesDetailsPage();
  const sitesPage = new SitesPage();
  const siteName = sitesData.addSiteDetails.siteName;
  const addrLine1 = sitesData.addSiteDetails.addrLine1;
  const addrLine2 = sitesData.addSiteDetails.addrLine2;
  const cityName = sitesData.addSiteDetails.cityName;
  const stateName = sitesData.addSiteDetails.stateName;
  const postalCode = sitesData.addSiteDetails.postalCode;
// const countryName = sitesData.addSiteDetails.countryName;
  const siteName1 = sitesData.addMandatoryFieldForSite.siteName;

  beforeAll(async (done) => {
    await login();
    await navigateToSitesPage();
    done();
  });

  it('Test01 verify Alert is opened clicking on cancel button', async () => {
    await cancelCreateNewSite(siteName, addrLine1, addrLine2, cityName, stateName, postalCode);
    expect(await sitesDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getAlertText()).toContain('Are you sure you want to discard the changes?');
  });

  it('Test02 verify cancel button in discard changes confirmation popup', async () => {
    await sitesDetailsPage.cancelAlert();
    expect(await sitesDetailsPage.isCreateNewSiteTitleDisplayed()).toBe(true);
  });

  it('Test03 verify discard button in discard changes confirmation popup', async () => {
    await sitesDetailsPage.clickCancelButton();
    await sitesDetailsPage.acceptAlert();
    expect(await sitesPage.isButtonCreateNewDisplayed()).toBe(true);
  });

  it('Test04 verify Alert is opened when we click Back To Sites link', async () => {
    await backToSitesWhileAddingSite(siteName);
    expect(await sitesDetailsPage.isAlertDialogDisplayed()).toBe(true);
    expect(await sitesDetailsPage.getAlertText()).toContain('Are you sure you want to discard the changes?');
  });

  it('Test05 verify cancel button in discard changes confirmation popup clicking Back to Sites', async () => {
    await sitesDetailsPage.cancelAlert();
    expect(await sitesDetailsPage.isCreateNewSiteTitleDisplayed()).toBe(true);
  });

  it('Test06 verify discard button in discard changes confirmation popup clicing Back to sites', async () => {
    await sitesDetailsPage.clickBackToSitesButton();
    await sitesDetailsPage.acceptAlert();
    expect(await sitesPage.isButtonCreateNewDisplayed()).toBe(true);
  });

  it('Test07 verify creating new site only with mandatory field (Site Name)', async () => {
    await createSiteWithMandatoryField(siteName1);
    expect(await sitesPage.isTableSitesDisplayed());
    expect(await sitesDetailsPage.getSitesTableFirstItem()).toContain('01 MandatorySiteName');
  });

  it('Test08 verify creating new site with all fields filled in', async () => {
    await createNewSite(siteName, addrLine1, addrLine2, cityName, stateName,postalCode);
    expect(await sitesPage.isTableSitesDisplayed());
    expect(await sitesDetailsPage.getSitesTableSecondItem()).toContain('01 SiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
  });

  afterAll(async (done) => {
    await deleteSite();
    expect(await sitesDetailsPage.getSitesTableFirstItem()).not.toContain('01 MandatorySiteName');
    await deleteSite();  
    expect(await sitesDetailsPage.getSitesTableFirstItem()).not.toContain('01 SiteName Addr1, Addr2, City, Brasov, PO123, Afghanistan');
    done();
  });
});
