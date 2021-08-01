import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';

export class ToastMessagePage {

    greenToastMessage = element.all(by.className('dx-toast-message'));

    public async greenToasterVerified(): Promise<any> {

        await new BrowserWaitHelper().BrowserWaitUntilPresenceOf(this.greenToastMessage, 5000);

        let result = await this.greenToastMessage.first().getText();

        return result;

    };


}; // end ToastMessagePage