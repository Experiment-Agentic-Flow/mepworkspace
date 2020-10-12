import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';
import { HoneycombIndexPage } from '../../../../src/app/pages/honeycomb-index.page';
import * as CommonResources from '../../../../common/resources/common.resources.json';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import { CompanySettingsPage } from '../../../../page-models/company-settings/company-settings.page';



export class SaveCompanysettingsPopupPage {

    constructor() {
        this.EventHandler = new EventHandler();
      }
    
      EventHandler: EventHandler;

    IndustrySelectInput = element(by.id('industry-select-input'));
    IndustrySelectOptionElectrical = element(by.id('electrical'));
    IndustrySelectOptionMechanical = element(by.id('mechanical'));
    SaveButton = element(by.id('company-settings-save'));
    

    public async clickIndustrySelectInput() {
        await this.EventHandler.Click(this.IndustrySelectInput);
        await browser.sleep(1000);
      }
    

      public async selectValueFromIndustrySelectInput(industry: string) {
        switch (industry) {
          case CompanySettingsResources.Electrical:
            await this.EventHandler.Click(this.IndustrySelectOptionElectrical);
            await browser.sleep(1000);
            break;
          case CompanySettingsResources.Mechanical:
            await this.EventHandler.Click(this.IndustrySelectOptionMechanical);
            await browser.sleep(1000);
            break;
        }}

        public async isSaveButtonEnabled() {
          return await this.EventHandler.IsElementEnabled(this.SaveButton);
          await browser.sleep(1000);
          }
      
        public async clickSaveButton() {
          await this.EventHandler.Click(this.SaveButton);
          await browser.sleep(1000);
         }  

    }
