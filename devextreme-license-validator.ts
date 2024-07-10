import config from 'devextreme/core/config'; 
import { licenseKey } from './devextreme-license'; 

//Use the provided license key to initialize DevExtreme
export function validateDevExtremeLicense() {
  config({ licenseKey });
}
