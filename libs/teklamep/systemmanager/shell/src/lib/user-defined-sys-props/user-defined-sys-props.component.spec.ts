/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UserDefinedSysPropsComponent } from './user-defined-sys-props.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { SystemManagerShellComponent } from '../system-manager-shell/system-manager-shell.component';
import { TeklamepSharedWarningMessageBoxModule } from '@hcworkspace/teklamep/shared/warning-message-box';

describe('UserDefinedSysPropsComponent', () => {
  let component: UserDefinedSysPropsComponent;
  let fixture: ComponentFixture<UserDefinedSysPropsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TeklamepSharedButtonModule,
        TeklamepSharedSingleOptionListModule,
        FormsModule,
        TeklamepSharedWarningMessageBoxModule
      ],
      declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserDefinedSysPropsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
