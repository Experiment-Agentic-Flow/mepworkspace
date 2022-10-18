/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-data-sharing',
  templateUrl: './data-sharing.component.html',
  styleUrls: ['./data-sharing.component.scss'],
})
export class DataSharingComponent implements OnInit {
  constructor() {}

  @Input() imagePath = './assets/Trimble_Globe_Earth.png';
  @Input() logoPath = '../../../../assets/images/LOGO.png';
  @Input() title = 'Help us improve!';
  @Input() text =
    'We are always looking to improve and optimize your experience. By accepting the data sharing program, together we can make a MEP solution that meets your needs! \nIn order to achieve this we will track how you interact with the software and you may be sharing your name, email, country and company name. \n\nThis data will be used only for development and strategy purposes. You can always opt out at any moment by clicking the button at the bottom right of any of the MEP special dialogs.';
  @Input() buttonText = 'Continue';
  @Input() accepted = false;
  @Output() consent = new EventEmitter<boolean>();
  @Output() errorResponse = new EventEmitter();

  ngOnInit(): void {}

  public submit() {
    this.consent.emit(this.accepted);
  }
}
