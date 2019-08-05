import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'contentselectorworkspacenew-element-selector-shell',
  templateUrl: './element-selector-shell.component.html',
  styleUrls: ['./element-selector-shell.component.scss']
})
export class ElementSelectorShellComponent implements OnInit {
  primaryButtonTextName = 'Place';
  secondaryButtonTextName = 'Cancel';
  enablePrimaryButton = true;
  foundTrimbleId = '';
  systemType = '';
  serializedOutput = '';
  //TODO: get bound object and methods names from wpf as input
  boundObjectName = 'boundObj';
  boundMethodNamePrimaryButton = 'getSelectionResult';
  boundMethodNameSecondaryButton = 'closeWindow';

  constructor(private readonly translateService: TranslateService) {
    translateService.setDefaultLang('en');

    translateService.use('en');
  }

  ngOnInit() {
    this.serializeOutputData();
  }

  /**
   * Serializes output data
   */
  serializeOutputData() {
    this.serializedOutput = JSON.stringify({
      trimble_id: this.foundTrimbleId,
      system_type: this.systemType,
      error_code: ''
    });
  }
}
