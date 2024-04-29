/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportSystemsComponent } from './import-systems.component';
import {
  IMPORT_SYSTEMS_FACADE_TOKEN,
  IImportSystemsFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/import-systems-facade-interface';
import { of } from 'rxjs';
import { SystemDef } from '../../../../../data-access/src/lib/domain/system-def';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';

describe('ImportSystemsComponent', () => {
  let component: ImportSystemsComponent;
  let fixture: ComponentFixture<ImportSystemsComponent>;
  let facade: IImportSystemsFacade;

  const systemsList1: SystemDef[] = [
    {
      name: 'System 1',
      unit: '',
      id: '',
      systemShape: '',
      systemUniqueId: '',
      hangerDisabledFor: '',
      isClearence: '',
      fittings: [],
      newName: 'New System 1',
      errorMessage: '',
    }
  ];

  const systemsList2: SystemDef[] = [
    {
      name: 'System 1',
      unit: '',
      id: '',
      systemShape: '',
      systemUniqueId: '',
      hangerDisabledFor: '',
      isClearence: '',
      fittings: [],
      newName: 'New System 1',
      errorMessage: '',
    },
  ];

  const system: SystemDef = {
    newName: 'System1', 
    name: '',
    unit: '',
    id: '',
    systemShape: '',
    systemUniqueId: '',
    hangerDisabledFor: '',
    isClearence: '',
    fittings: [],
    errorMessage: '',
  };

  facade = {} as IImportSystemsFacade;
  facade.closeWindow = jest.fn().mockReturnValue(of(true));
  facade.windowResize = jest.fn();
  facade.showWindow = jest.fn();
  facade.getLocalStorageForImportSystemsFile = jest.fn().mockReturnValue(of(''));
  facade.getAllImportSystems = jest.fn().mockReturnValue(systemsList1);
  facade.getSystemsFromConfiguration = jest.fn().mockReturnValue(systemsList1);
  facade.importSystemsLogic = jest.fn().mockReturnValue(SystemManagerExportReturnCodes.Success);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportSystemsComponent],
      providers: [{ provide: IMPORT_SYSTEMS_FACADE_TOKEN, useValue: facade }],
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
    system.newName = '1System';

    component.onUserInputChanged(system);

    expect(system.errorMessage).toBe(GlobalConstants.NameMustNotStartWithNumber);
  });

  it('should set errorMessage to GlobalConstants.NameAlreadyInUse if newName is the same as name', () => {
    system.newName = 'System 1';
    system.name = 'System 1';
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;

    component.onUserInputChanged(system);
    
    expect(system.errorMessage).toBe(GlobalConstants.NameAlreadyInUse);
  });

  it('should set errorMessage to GlobalConstants.NameAlreadyInUse if newName is a duplicate', () => {
    component.systemsList = systemsList1;
    system.name = 'System 1';
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;
    system.newName = 'System 1';
    
    component.onUserInputChanged(system);

    expect(system.errorMessage).toBe(GlobalConstants.NameAlreadyInUse);
  });

  it('should clear errorMessage and update newName in duplicateSystemsList if newName is valid', () => {
    component.systemsList = systemsList1;
    system.name = 'System 1';
    system.newName = 'abc';
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;
    system.errorMessage = 'error';
    
    component.onUserInputChanged(system);

    expect(system.errorMessage).toBe('');
  });

  it('should set inputCompleted to true if all newNames are valid on onUserInputChanged', () => {
    component.systemsList = systemsList1;
    system.name = 'System 1';
    system.newName = 'abc';
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;
    system.errorMessage = '';

    component.onUserInputChanged(system);

    expect(component.inputCompleted).toBeTruthy();
  });

  it('should return true if system is duplicate', () => {
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;
    system.name = 'System 1';

    const result = component.isDuplicate(system.name);

    expect(result).toBeTruthy()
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
    systemsList1[0].newName = 'System 1';
    component.systemsList = systemsList1;
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;

    component.import();

    expect(component.systemsList[0].errorMessage).toBe(GlobalConstants.SystemNameExistsInConfiguration);
  });

  it('should set inputCompleted to true if all newNames are valid on import', () => {
    systemsList1[0].errorMessage = '';
    systemsList1[0].newName = '';
    component.systemsList = systemsList1;
    systemsList2[0].name = 'System';
    component.duplicateSystemsList = systemsList2;

    component.import();

    expect(component.inputCompleted).toBeTruthy();
  });

  it('should call hideAlert and importSystemsLogic if inputCompleted is true with result ImportSuccess', () => {
    systemsList1[0].errorMessage = '';
    systemsList1[0].newName = '';
    component.systemsList = systemsList1;
    systemsList2[0].name = 'def';
    component.duplicateSystemsList = systemsList2;
    jest.spyOn(facade, 'importSystemsLogic').mockReturnValue(SystemManagerExportReturnCodes.ImportSuccess);
    jest.spyOn(component, 'closeWindow');

    component.import();

    expect(component.inputCompleted).toBeTruthy();
    expect(component.showAlert).toBeFalsy();
    expect(component.alertMessage).toBe('');
    expect(facade.importSystemsLogic).toHaveBeenCalled();
    expect(component.closeWindow).toHaveBeenCalled();
  });

  it('should call hideAlert and importSystemsLogic if inputCompleted is true with result FailImport', () => {
    systemsList1[0].errorMessage = '';
    systemsList1[0].newName = '';
    component.systemsList = systemsList1;
    systemsList2[0].name = 'def';
    component.duplicateSystemsList = systemsList2;
    jest.spyOn(facade, 'importSystemsLogic').mockReturnValue(SystemManagerExportReturnCodes.FailImport);

    component.import();

    expect(facade.importSystemsLogic).toHaveBeenCalled();
    expect(component.showAlert).toBeTruthy();
    expect(component.alertMessage).toBe(GlobalConstants.ImportSystemFailed);
    expect(component.alertType).toBe(AlertType.Warning);
    expect(component.alertName).toBe(GlobalConstants.ImportSystemTitle);
  });

  it('should call showGeneralErrorAlert if inputCompleted is false', () => {
    systemsList1[0].newName = 'System 1';
    component.systemsList = systemsList1;
    systemsList2[0].name = 'System 1';
    component.duplicateSystemsList = systemsList2;
    
    component.import();
    
    expect(component.showAlert).toBeTruthy();
    expect(component.alertMessage).toBe(GlobalConstants.CheckSystemName);
    expect(component.alertType).toBe(AlertType.WarningError);
  });
});
