import { environment } from "../../environments/environment";
import { TeklaLicenseConfig } from "@hcworkspace/teklalicense";

export const teklaLicenseConfig: TeklaLicenseConfig =
{
  productSKUs: environment.productSKUs,
  trialproductSKUs: environment.trialproductSKUs,
  licenseURI: environment.licenseURI,
  licenseURIv2: environment.licenseURIv2,
  authenticationURIv2: environment.authenticationURIv2,
  estimateURI: environment.estimateURI
}
