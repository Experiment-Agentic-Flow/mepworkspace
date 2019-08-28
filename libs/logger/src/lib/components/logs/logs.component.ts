import { Component, OnInit } from '@angular/core';
import { LogsFacade } from '../../+state/logs.facade';

@Component({
  selector: 'mep-logs',
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.scss']
})
export class LogsComponent implements OnInit {

  constructor(private logsFacade: LogsFacade) { }


  userLogs = null;
  popupVisible = false;

  ngOnInit() {
    this.userLogs = this.logsFacade.allLogs$;

    this.logsFacade.loadUserLogs();
  }

  showLogs() {
    this.popupVisible = true;
  }

}
