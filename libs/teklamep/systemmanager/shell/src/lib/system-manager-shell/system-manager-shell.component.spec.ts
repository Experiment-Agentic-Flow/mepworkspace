/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemManagerShellComponent } from './system-manager-shell.component';
import { TeklamepSharedButtonModule } from '@hcworkspace/teklamep/shared/button';
import { TeklamepSharedSingleOptionListModule } from '@hcworkspace/teklamep/shared/single-option-list';
import { FormsModule } from '@angular/forms';
import { UserDefinedSysPropsComponent } from '../user-defined-sys-props/user-defined-sys-props.component';
import { ReceiveMessageHandler, DotNetRequestMessageService } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerReceiveController } from './system-manager-receive.controller';
import { SystemManagerRequestController } from './system-manager-request.controller';

class ReceiveMessageHandlerMock {
  public registerController(controller: SystemManagerReceiveController) {}
}

class SystemManagerRequestControllerMock {
  public getSystemProperties() {}
}

describe('SystemManagerShellComponent', () => {
  let component: SystemManagerShellComponent;
  let fixture: ComponentFixture<SystemManagerShellComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSharedButtonModule, TeklamepSharedSingleOptionListModule, FormsModule],
      declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],
      providers: [
        { provide: ReceiveMessageHandler, useClass: ReceiveMessageHandlerMock },
        { provide: SystemManagerRequestController, useClass: SystemManagerRequestControllerMock }
      ]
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

  it('OnInit test', () => {
    const getSystemPropertiesSpy = spyOn((component as any).controller, 'getSystemProperties');

    component.ngOnInit();

    expect(getSystemPropertiesSpy).toHaveBeenCalledTimes(1);
  });
});
