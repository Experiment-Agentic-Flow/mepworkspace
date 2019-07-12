import { Component, OnInit, NgZone, Input } from '@angular/core';
import {ALERTS} from "./messageAlertTypes";
import {TranslateService} from '@ngx-translate/core';

@Component({
  selector: 'contentselectorworkspacenew-error-handler',
  templateUrl: './error-handler.component.html',
  styleUrls: ['./error-handler.component.scss']
})
export class ErrorHandlerComponent  {



  //  @Input() 
   key ='Server error';
test = ALERTS["No data"];

  private typeOfNotification = ALERTS['Server error'].type;
  private message=ALERTS["No data"].message;
  private title=ALERTS["No data"].title;
  private link=ALERTS["No data"].link;
  private linkMessage=ALERTS["No data"].linkMessage;

  constructor(public translate: TranslateService) {
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    const browserLang = translate.getBrowserLang();
    translate.use(browserLang.match(/en|fr/) ? browserLang : 'en');
  
  }

  setButtonVisibility():boolean{
      return (this.typeOfNotification === "warning");
  }

}
