import {browser,by,element,$,$$, protractor} from 'protractor/built';
import { EventHandler } from '../handlers/event-handler';

export class HeaderPage {
    
    constructor() {
        this.EventHandler = new EventHandler()
      }
    
    EventHandler: EventHandler;

    //element locators
    userSettingsButton = element(by.id('userSettings'));

    static timeout = 10000;

    public async clickUserSettingsButton(): Promise <any> {
        await this.EventHandler.Click(this.userSettingsButton);
    };


}; // end HeaderPage