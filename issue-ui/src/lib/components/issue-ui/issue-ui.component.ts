/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, ViewEncapsulation } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'mep-issue-ui',
  templateUrl: './issue-ui.component.html',
  styleUrls: [
    '../../../../../../../node_modules/devextreme/dist/css/dx.common.css',
    '../../../../../../../node_modules/devextreme/dist/css/dx.light.css',
    './issue-ui.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class IssueUiComponent implements OnInit {

  @Input() language = 'en';

  constructor(private translate: TranslateService) { }

  ngOnInit() {
    this.translate.setDefaultLang(this.language);
  }


  isReloadIssuesButtonEnabled(): boolean {
    return false;
  }

  isCloseButtonEnabled(): boolean {
    return false;
  }
}
