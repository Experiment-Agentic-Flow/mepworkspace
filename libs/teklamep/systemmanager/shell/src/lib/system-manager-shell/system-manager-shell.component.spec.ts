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
      declarations: [SystemManagerShellComponent, UserDefinedSysPropsComponent],
      providers: [
        { provide: ReceiveMessageHandler, useClass: ReceiveMessageHandlerMock },
        { provide: SystemManagerRequestController, useClass: SystemManagerRequestControllerMock }
      ]
    }).compileComponents();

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

  it('ngOnInit method', () => {
    spyOn(JSON, 'parse');
    spyOn(component as any, 'populateLists');

    component.ngOnInit();

    expect(JSON.parse).toHaveBeenCalledTimes(1);
    expect((component as any).populateLists).toHaveBeenCalledTimes(1);
  });

  it('test populate lists', () => {
    const testObject = [
      {
        localization: 'testLocalization1',
        discipline: 'testDiscipline1',
        disciplineKey: 'testDisciplineKey1',
        systemKey: 'testSystemKey1',
        systemType: 'testSystemType1',
        systemName: 'testSystemName1',
        systemCode: 'testSystemCode1'
      },
      {
        localization: 'testLocalization2',
        discipline: 'testDiscipline2',
        disciplineKey: 'testDisciplineKey2',
        systemKey: 'testSystemKey2',
        systemType: 'testSystemType2',
        systemName: 'testSystemName2',
        systemCode: 'testSystemCode2'
      }
    ];

    const disciplineListResult = [{ name: 'testDiscipline1' }, { name: 'testDiscipline2' }];
    const systemTypeListResult = [{ name: 'testSystemType1' }, { name: 'testSystemType2' }];
    const systemNameCodeListResult = [
      { name: 'testSystemName1', code: 'testSystemCode1' },
      { name: 'testSystemName2', code: 'testSystemCode2' }
    ];

    (component as any).objectList = testObject;
    (component as any).populateLists();

    expect(component.disciplineList).toEqual(disciplineListResult);
    expect(component.systemTypeList).toEqual(systemTypeListResult);
    expect(component.systemNameCodeList).toEqual(systemNameCodeListResult);
  });

  it('should change the isWarningVisible to false', () => {
    (component as any).isWarningVisible = true;

    component.deleteWarningConfirmation(true);

    expect((component as any).isWarningVisible).toBeFalsy();
  });
});
