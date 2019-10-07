/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { IssueController } from '../../controllers/issue-controller';

@Component({
  selector: 'mep-issue-ui',
  templateUrl: './issue-ui.component.html',
  styleUrls: ['./issue-ui.component.scss']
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
