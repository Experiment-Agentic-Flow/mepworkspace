import { ConfigReaderFactory } from '@technology/config-reader'; 

const productionEnv = 'production';
const prodKeyLabel = 'prod';
const passwordKeyName = 'TeklaMEP:E2ETestUser:Password';
const usernameKeyName = 'TeklaMEP:E2ETestUser:Username';

export class AzureConfigProvider{
    static UserPassword: string;

    static async SetPlaywrightCredeantials(environment: string){
        const azureReader = ConfigReaderFactory.createAzureReader();
        var azureSettings = {
          Engineering: [
            { key: usernameKeyName, label: '' },
            { key: passwordKeyName, label: '' }
          ],
        };

        if(environment === productionEnv){
          azureSettings.Engineering.forEach(entry => {
            entry.label = prodKeyLabel;
          })
        }

        var result = await azureReader.read(azureSettings);
        
        process.env.PlaywrightUsername = result.Engineering.config[usernameKeyName];
        process.env.PlaywrightPassword = result.Engineering.config[passwordKeyName];
    }
}