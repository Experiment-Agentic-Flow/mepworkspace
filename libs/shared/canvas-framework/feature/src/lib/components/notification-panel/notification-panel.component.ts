import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-notification-panel',
  templateUrl: './notification-panel.component.html',
  styleUrls: ['./notification-panel.component.css']
})
export class NotificationPanelComponent implements OnInit {

  @Input() position: any;
  @Input() message: any;
  @Input() display: boolean;

  @Output() notificationPanelEvent = new EventEmitter<any>();

  constructor() { }

  ngOnInit() {
  }

}
