/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */
import {
  Component,
  OnInit,
  Input,
  SimpleChanges,
  OnChanges
} from '@angular/core';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-ok-cancel-buttons',
  templateUrl: './ok-cancel-buttons.component.html',
  styleUrls: ['./ok-cancel-buttons.component.scss']
})
export class OkCancelButtonsComponent implements OnInit {
  @Input() primaryButtonTextName: string;
  @Input() secondaryButtonTextName: string;
  @Input() primaryButtonEnableState = true;
  @Input() secondaryButtonEnableState = true;
  @Input() parsedSerializedValue: string;
  @Input() boundObjectName: string;
  @Input() boundMethodNamePrimaryButton = '';
  @Input() boundMethodNameSecondaryButton = '';

  constructor(private translate: TranslateService) {
    translate.addLangs(['en']);
    translate.setDefaultLang('en');
    const browserLang = translate.getBrowserLang();
    translate.use(
      browserLang.match(/en/) ? browserLang : translate.getDefaultLang()
    );
  }
  ngOnInit() {
    if (UserConfig.trimbleId) {
      this.primaryButtonTextName = 'edit';
    } else {
      if (UserConfig.category === 'Flowpath') {
        this.primaryButtonTextName = 'draw';
      } else {
        this.primaryButtonTextName = 'place';
      }
    }
  }

  primaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNamePrimaryButton](
      this.parsedSerializedValue
    );
  }

  secondaryBoundMethod() {
    window[this.boundObjectName][this.boundMethodNameSecondaryButton]();
  }
}
