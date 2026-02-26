import * as wijmo from '@mescius/wijmo';
import { wijmoLicenseKey } from './wijmo-license';

//Validate the provided Wijmo license
export function validateWijmoLicense() {
    if (wijmoLicenseKey && wijmoLicenseKey.trim() !== '') {
        wijmo.setLicenseKey(wijmoLicenseKey);
      }
}
