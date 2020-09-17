/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, EventEmitter, Output, SimpleChanges, OnChanges, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ListProperty } from '@hcworkspace/teklamep/systemmanager/util';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'hcworkspace-user-defined-sys-props',
  templateUrl: './user-defined-sys-props.component.html',
  styleUrls: ['./user-defined-sys-props.component.scss']
})
export class UserDefinedSysPropsComponent implements OnInit, OnDestroy {
  @Input() titleText: string;
  @Input() buttonsRemoved = true;
  @Input() inputFieldsDisabled = false;
  @Input() deleteButtonDisabled = true;
  @Input() inputsBorderEnabled = true;
  @Input() focusSystemNameInput: Observable<void>;

  @Output() deleteButtonDisabledChange = new EventEmitter<boolean>();
  @Output() saveChanges: EventEmitter<ListProperty> = new EventEmitter();
  @Output() cancelChanges = new EventEmitter<boolean>();

  @ViewChild('systemNameInput') systemNameInputElement: ElementRef;

  areValuesChanged = false;
  currentSystemCode = this.systemCode;
  currentSystemName = this.systemName;
  inputsMaxLength = 100;

  private _systemName: string;
  private _systemCode: string;
  private focusSystemNameInputSubscription: Subscription;

  @Input() set systemName(value: string) {
    this._systemName = value;
    this.currentSystemName = value;
    this.areValuesChanged = false;
  }
  get systemName(): string {
    return this._systemName;
  }

  @Input() set systemCode(value: string) {
    this._systemCode = value;
    this.currentSystemCode = value;
  }
  get systemCode(): string {
    return this._systemCode;
  }

  constructor() {}

  ngOnInit() {
    this.focusSystemNameInputSubscription = this.focusSystemNameInput.subscribe(() => {
      setTimeout(()=>{
        this.systemNameInputElement.nativeElement.focus();
      },0);
    });
  }

  ngOnDestroy() {
    this.focusSystemNameInputSubscription.unsubscribe();
  }

  /**
   * Users defined system name code
   */
  userDefinedSystemNameCode() {
    this.systemCode = this.currentSystemCode;
    this.systemName = this.currentSystemName;

    this.saveChanges.emit({ name: this.currentSystemName, code: this.currentSystemCode });
  }

  /**
   * Cancels user defined sys props component
   */
  cancel() {
    this.cancelChanges.emit(this.areValuesChanged);
  }

  /**
   * Inputs changed
   * @param name
   * @param code
   */
  inputChanged(name: any, code: any) {
    this.currentSystemName = name;
    this.currentSystemCode = code;
    this.inputsBorderEnabled = true;

    if (
      this.currentSystemName &&
      this.currentSystemCode &&
      this.currentSystemName.trim() &&
      this.currentSystemCode.trim()
    ) {
      this.areValuesChanged = true;
      this.deleteButtonDisabledChange.emit(true);
    } else {
      this.areValuesChanged = false;
    }

    if (this.systemName === this.currentSystemName && this.systemCode === this.currentSystemCode) {
      this.areValuesChanged = false;
      this.deleteButtonDisabledChange.emit(false);
    }
  }
}
