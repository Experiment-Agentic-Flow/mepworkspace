/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemManagerShellComponent } from './system-manager-shell.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { UserDefinedSysPropsComponent } from '../user-defined-sys-props/user-defined-sys-props.component';
import { TeklamepSharedWarningMessageBoxModule } from '@hcworkspace/teklamep/shared/warning-message-box';

describe('SystemManagerShellComponent', () => {
  let component: SystemManagerShellComponent;
  let fixture: ComponentFixture<SystemManagerShellComponent>;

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
    fixture = TestBed.createComponent(SystemManagerShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change the isWarningVisible to false', () => {
    (component as any).isWarningVisible = true;

    component.deleteWarningConfirmation(true);

    expect((component as any).isWarningVisible).toBeFalsy();
  });
});
