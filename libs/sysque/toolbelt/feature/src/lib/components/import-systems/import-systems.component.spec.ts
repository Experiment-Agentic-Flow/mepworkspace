/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportSystemsComponent } from './import-systems.component';
import {
  IMPORT_SYSTEMS_FACADE_TOKEN,
  IImportSystemsFacade
} from '../../../../../data-access/src/lib/domain/facades-models/import-systems-facade-interface';
import { SysqueFrameModule } from '../../../../../../shared/ui/src/lib/components/sysque-frame';
import { of } from 'rxjs';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MockComponent } from 'ng-mocks';
import { DxButtonModule, DxTooltipComponent } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { AlertModule } from '../../../../../../shared/ui/src/lib/components/alert';
import { AlertStatus } from '../../../../../../shared/ui/src/lib/components/alert/alert-types';

describe('ImportSystemsComponent', () => {
  let component: ImportSystemsComponent;
  let fixture: ComponentFixture<ImportSystemsComponent>;
  let facade: IImportSystemsFacade;

  let systemsList1: string[] = ['System 1'];

  let systemsList2: string[] = ['System 101'];

  let system: string = 'System1';

  facade = {} as IImportSystemsFacade;
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.windowResize = jest.fn();
  facade.getLocalStorageForImportSystemsFile = jest.fn().mockReturnValue(of(''));
  facade.getAllImportSystems = jest.fn().mockReturnValue(of(systemsList1));
  facade.getSystemsFromConfiguration = jest.fn().mockReturnValue(systemsList2);
  facade.importSystemsLogic = jest.fn().mockReturnValue(SystemManagerExportReturnCodes.Success);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportSystemsComponent, MockComponent(DxTooltipComponent)],
      imports: [CommonModule, FormsModule, AlertModule, SysqueFrameModule, DxButtonModule],
      providers: [{ provide: IMPORT_SYSTEMS_FACADE_TOKEN, useValue: facade },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ImportSystemsComponent);
    component = fixture.componentInstance;
    jest.useFakeTimers();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set errorMessage to GlobalConstants.NameMustNotStartWithNumber if newName does not start with a letter', () => {
    component.systemsDictionary = { [system]: '1System' };

    component.onUserInputChanged(system);

    expect(component.systemsErrors[system]).toBe(GlobalConstants.NameMustNotStartWithNumber);
  });

  it('should set errorMessage to GlobalConstants.NameAlreadyInUse if newName is the same as name', () => {
    system = 'System 1';
    component.systemsDictionary = { [system]: system };
    component.systemsErrors = {};

    component.onUserInputChanged(system);

    expect(component.systemsErrors[system]).toBe(GlobalConstants.NameAlreadyInUse);
  });

  it('should set errorMessage to GlobalConstants.NameAlreadyInUse if newName is a duplicate', () => {
    component.systemsDictionary = {
      [system]: 'ExistingName',
      AnotherSystem: 'ExistingName',
    };
    component.systemsErrors = {};

    component.onUserInputChanged(system);

    expect(component.systemsErrors[system]).toBe(GlobalConstants.NameAlreadyInUse);
  });

  it('should clear errorMessage and update newName in duplicateSystemsDictionary if newName is valid', () => {
    component.systemsDictionary = { [system]: 'New Name' };
    component.systemsErrors = { [system]: 'PreviousErrorMessage' };
    component.duplicateSystemsDictionary = {};

    component.onUserInputChanged(system);

    expect(component.systemsErrors[system]).toBe('');
    expect(component.duplicateSystemsDictionary[system]).toEqual('New Name');
  });

  it('should set inputCompleted to true if all newNames are valid on onUserInputChanged', () => {
    component.systemsDictionary = { [system]: 'New Name' };
    component.systemsErrors = { [system]: 'PreviousErrorMessage' };
    component.duplicateSystemsDictionary = {};

    component.onUserInputChanged(system);

    expect(component.inputCompleted).toBeTruthy();
  });

  it('should return true if system is duplicate', () => {
    component.duplicateSystemsDictionary = { [system]: 'DuplicateSystemName' };

    const result = component.isDuplicate(system);

    expect(result).toBeTruthy();
  });

  it('should return false if system is nott duplicate', () => {
    component.duplicateSystemsDictionary = { 'system 10': 'DuplicateSystemName' };

    const result = component.isDuplicate(system);

    expect(result).toBeFalsy();
  });

  it('should close the window', () => {
    component.closeWindow();

    expect(facade.closeWindow).toHaveBeenCalled();
  });

  it('should dismiss the alert', () => {
    component.onDismissClick();

    expect(component.showAlert).toBeFalsy();
    expect(component.alertMessage).toBe('');
  });

  it('should set errorMessage to GlobalConstants.SystemNameExistsInConfiguration if newName exists in configurationSystems', () => {
    component.systemsDictionary = { [system]: 'System 101' };
    component.systemsErrors = {};
    component.setConfigurationSystems(['System 101']);

    component.import();

    expect(component.systemsErrors[system]).toBe(GlobalConstants.SystemNameExistsInConfiguration);
  });

  it('should set inputCompleted to true if all newNames are valid on import', () => {
    component.systemsDictionary = { [system]: 'Valid system' };
    component.systemsErrors = { [system]: '' };
    component.setConfigurationSystems(['test']);
    jest.spyOn(facade, 'importSystemsLogic').mockReturnValue(of(SystemManagerExportReturnCodes.Success));

    component.import();

    expect(component.inputCompleted).toBeTruthy();
  });

  it('should call closeWindow and importSystemsLogic if inputCompleted is true with result ImportSuccess', () => {
    component.systemsDictionary = { [system]: 'New Name' };
    component.systemsErrors = { [system]: '' };
    component.inputCompleted = true;
    component.setConfigurationSystems(['test1']);
    jest.spyOn(facade, 'importSystemsLogic').mockReturnValue(of(SystemManagerExportReturnCodes.ImportSuccess));
    jest.spyOn(component, 'closeWindow');

    component.import();

    expect(component.inputCompleted).toBeTruthy();
    expect(component.showAlert).toBeFalsy();
    expect(component.alertMessage).toBe('');
    expect(facade.importSystemsLogic).toHaveBeenCalled();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call hideAlert and importSystemsLogic if inputCompleted is true with result FailImport', () => {
    component.systemsDictionary = { [system]: 'New Name' };
    component.systemsErrors = { [system]: '' };
    component.inputCompleted = true;
    component.setConfigurationSystems(['test3']);
    jest.spyOn(facade, 'importSystemsLogic').mockReturnValue(of(SystemManagerExportReturnCodes.FailImport));

    component.import();

    expect(facade.importSystemsLogic).toHaveBeenCalled();
    expect(component.showAlert).toBeTruthy();
    expect(component.alertMessage).toBe(GlobalConstants.ImportSystemFailed);
    expect(component.alertStatus).toBe(AlertStatus.Warning);
    expect(component.alertName).toBe(GlobalConstants.ImportSystemTitle);
  });

  it('should call showGeneralErrorAlert if inputCompleted is false', () => {
    component.systemsDictionary = { [system]: 'Valid name' };
    component.systemsErrors = { [system]: 'Error message' };
    component.inputCompleted = false;
    component.setConfigurationSystems(['Valid name']);

    component.import();

    expect(component.showAlert).toBeTruthy();
    expect(component.alertMessage).toBe(GlobalConstants.CheckSystemName);
    expect(component.alertStatus).toBe(AlertStatus.Warning);
  });
});
