/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ApplyIdInfo } from '../../../models/apply-id-model';

@Component({
  selector: 'apply-id',
  templateUrl: './apply-id.component.html',
  styleUrls: ['./apply-id.component.scss'],
})

export class ApplyIdComponent {
  @Input() title: string;
  @Input() data: ApplyIdInfo
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  id: string = '';
  isApplyButtonDisabled: boolean = true;

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  onUserInputChanged() {
    this.validateApplyButton();
  }

  validateApplyButton() {
    this.isApplyButtonDisabled = !this.id || (this.id && this.id.length < 1) || (this.id && this.id === ' ');
  }

  applyId(){
    console.log('applyConduitId');
  }
}
