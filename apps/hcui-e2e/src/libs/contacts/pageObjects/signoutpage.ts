import { browser, ElementFinder, element, by, protractor } from 'protractor'

export class SignoutPage {
    txtConfirmationMessage = element(by.className("dx-dialog-message"));
   // txtPassword = element(by.id("password"));
    btnCancel = element(by.xpath("//span[.='Cancel']"));
    btnSignout = element(by.css("div.modal-blue-button .dx-button-text"));
    }
