import { clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { CreateEstimatePopUpPage } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { UserSettingsPage } from '../../../src/libs/authenticate/pages/user-settings.page';
import { HoneycombIndexPage } from '../../../src/app/pages/honeycomb-index.page';
import { getUKLicenseFlag, getMcaaLicenseFlag } from '../../../src/libs/authenticate/utils/region-settings-helper.util';

export async function verifyRegionSupportFfFunctionality(region: string): Promise<void> {
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const estimatesPage = new EstimatesPage();
  await clickCreateEstimateOrCreateFirstEstimateButton();
  if (region === 'United Kingdom') {
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(false);
  }
  else if (region === 'United States' || 'Canada') {
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(true);
  }
  await createEstimatePopUpPage.cancelEstimate();
}

export async function verifyMCAAFlag(ff: string,region: string): Promise<void> {
  const honeycombIndexPage = new HoneycombIndexPage();
  const userSettingsPage = new UserSettingsPage();
  await honeycombIndexPage.clickUserSettingsButton();
  if (ff === 'UK') {
    expect(await userSettingsPage.isMcaaTokenButtonDisplayed()).toBe(false);
  }
  else if ((ff === 'US')&& (region==='United States'||region==='Canada')) {
    expect(await userSettingsPage.isMcaaTokenButtonDisplayed()).toBe(true);
  }
  else if ((ff === 'US')&& (region==='United Kingdom')) {
    expect(await userSettingsPage.isMcaaTokenButtonDisplayed()).toBe(false);
  }
}

export async function verifyLicenseFlag(ff: string, region: string): Promise<void> {
  if (ff === 'UK') {
    if (region === 'United Kingdom') {
      expect(await getUKLicenseFlag()).toBe(true);
      expect(await getMcaaLicenseFlag()).toBe(false);
    }
    else if (region === 'United States' || region === 'Canada') {
      expect(await getUKLicenseFlag()).toBe(false);
      expect(await getMcaaLicenseFlag()).toBe(true);
    }
  }
  if (ff === 'US') {
    if (region === 'United States' || region === 'Canada') {
      expect(await getUKLicenseFlag()).toBe(false);
      expect(await getMcaaLicenseFlag()).toBe(true);
    }
    else if (region === 'United Kingdom') {
      expect(await getUKLicenseFlag()).toBe(true);
      expect(await getMcaaLicenseFlag()).toBe(false);
    }
  }
}

