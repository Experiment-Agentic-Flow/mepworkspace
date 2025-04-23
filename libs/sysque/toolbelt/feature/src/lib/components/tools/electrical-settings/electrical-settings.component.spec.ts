/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalSettingsComponent } from './electrical-settings.component';
import { ElectricalSettingsInfo } from '../../../models/electrical-settings-model';
import { ELECTRICAL_SETTINGS_FACADE_TOKEN, IElectricalSettingsFacade } from '../../../../../../data-access/src/lib/domain/facades-models/electrical-settings-facade-interface';
import { concat, of } from 'rxjs';
import { ElectricalSettingsShortcutInformation } from '../../../models/electrical-settings-menu-info';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxButtonComponent, DxSelectBoxComponent, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';
import { FormsModule } from '@angular/forms';
import { SysqueFrameModule } from '../../../../../../../shared/ui/src/lib/components/sysque-frame';
import { AcrylicSurfaceService } from '../../../acrylic-surface/acrylic-surface.service';
import { GlobalConstants } from '../../../constants/global-constants';
import { AlertStatus, IAlert } from '../../../../../../../shared/ui/src/lib/components/alert/alert-types';
import { ElectricalSettingsShortcuts } from '../../../models/electrical-settings-shortcuts';
import { ElectricalSettingsInformation } from '../../../models/electrical-settings-information';
import { ElectricalSettingsStatusResult } from '../../../models/electrical-settings-return';
import { ElectricalSettingsReturnCodes } from '../../../models/electrical-settings-return-codes';
import { AlertModule } from '../../../../../../../shared/ui/src/lib/components/alert';
import { SysqueElectricalState } from '../../../models/sysque-electrical-state';

describe('ElectricalSettingsComponent', () => {
  let component: ElectricalSettingsComponent;
  let fixture: ComponentFixture<ElectricalSettingsComponent>;
  let acrylicSurfaceService: jest.Mocked<AcrylicSurfaceService>;
  let facade: IElectricalSettingsFacade;

  beforeEach(async () => {
    jest.clearAllMocks();

    Object.defineProperty(window, 'localStorage', {
      value: {
        removeItem: jest.fn(),
        setItem: jest.fn(),
        getItem: jest.fn()
      },
      writable: true,
    });

    facade = {
      getElectricalSystemsInformation: jest.fn().mockReturnValue(of({})),
      getElectricalShortcutsModifiersInformation: jest.fn().mockReturnValue(of({})),
      getInvalidShortcuts: jest.fn().mockReturnValue(of({})),
      applyPreferences: jest.fn(),
      closeWindow: jest.fn(),
      updateLocalStorage: jest.fn(),
      onWindowResize: jest.fn(),
      getState: jest.fn().mockReturnValue(new SysqueElectricalState())
    } as unknown as jest.Mocked<IElectricalSettingsFacade>;

    acrylicSurfaceService = {
      hide: jest.fn(),
    } as unknown as jest.Mocked<AcrylicSurfaceService>;

    await TestBed.configureTestingModule({
      declarations: [
        ElectricalSettingsComponent,
        MockComponent(DxButtonComponent),
        MockComponent(DxSelectBoxComponent),
        MockComponent(DxTooltipComponent)
      ],
      imports: [
        CommonModule,
        FormsModule,
        AlertModule,
        SysqueFrameModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: ELECTRICAL_SETTINGS_FACADE_TOKEN, useValue: facade },
        { provide: AcrylicSurfaceService, useValue: acrylicSurfaceService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ElectricalSettingsComponent);
    component = fixture.componentInstance;
    component.data = new ElectricalSettingsInfo();
    component.selectedValueMap = [];
    component.invalidElements = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isConduitRunSelectionVisible to true if releaseVersion is greater than 12.0.1', () => {
    // Arrange
    const mockState = {releaseVersion: '12.1.0'};
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(mockState);
    jest.spyOn(component, 'isVersionGreaterThan1201').mockReturnValue(true);
    component.isConduitRunSelectionVisible = false;

    // Act
    const state = facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    component.releaseVersion = state.releaseVersion;
    if (component.isVersionGreaterThan1201(component.releaseVersion)) {
      component.isConduitRunSelectionVisible = true;
    }

    // Assert
    expect(facade.getLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.isVersionGreaterThan1201).toHaveBeenCalledWith('12.1.0');
    expect(component.isConduitRunSelectionVisible).toBe(true);
  });

  it('should not set isConduitRunSelectionVisible to true if releaseVersion is not greater than 12.0.1', () => {
    // Arrange
    const mockState = {releaseVersion: '12.0.0'};
    jest.spyOn(facade, 'getLocalStorage').mockReturnValue(mockState);
    jest.spyOn(component, 'isVersionGreaterThan1201').mockReturnValue(false);
    component.isConduitRunSelectionVisible = false;
    
    // Act
    const state = facade.getLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    component.releaseVersion = state.releaseVersion;
    if (component.isVersionGreaterThan1201(component.releaseVersion)) {
      component.isConduitRunSelectionVisible = true;
    }

    // Assert
    expect(facade.getLocalStorage).toHaveBeenCalledWith(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    expect(component.isVersionGreaterThan1201).toHaveBeenCalledWith('12.0.0');
    expect(component.isConduitRunSelectionVisible).toBe(false);
  });

  it('should get alert details', () => {
    // Arrange
    const expectedAlert: IAlert = {
      message: GlobalConstants.ChangesAppliedSuccessfully,
      type: AlertStatus.Success,
      isDismissable: true,
    };

    // Act & Assert
    expect(component.alert).toEqual(expectedAlert);
  })

  it('should initialize component properties', () => {
    // Arrange
    const informations: ElectricalSettingsInformation = {
      menuInfo: [ { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3' } ],
      tooltips: false,
      worksharingNotification: false,
      editDeleteAddFitting: false,
      rotationAngle: '',
      imageDescription: '',
      alternateDescription: '',
      isNominalSize: false,
      connectSize: ''
    };
    const shortcuts: ElectricalSettingsShortcuts = {
      shortcutsKeyOne: [],
      shortcutsKeyTwo: [],
      shortcutsKeyThree: [],
    };

    jest.spyOn(facade, 'getElectricalSystemsInformation').mockReturnValue(of({ result: informations }));
    jest.spyOn(facade, 'getElectricalShortcutsModifiersInformation').mockReturnValue(of({ result: shortcuts }));

    // Act
    component.ngOnInit();

    // Assert
    expect(component.data.firstSlideName).toBe(GlobalConstants.KeyboardShortcuts);
    expect(component.data.secondSlideName ).toBe(GlobalConstants.Preferences);
    expect(component.data.applyName).toBe(GlobalConstants.ApplyButton);
    expect(component.data.restoreName).toBe(GlobalConstants.RestoreDefaultsButton);
    expect(component.componentTitle).toBe(GlobalConstants.SysQueSettings);
    expect(component.isEnableTooltips).toBeFalsy();
    expect(component.isWorksharingAlerts).toBeFalsy();
    expect(component.isEditDeleteAddFitting).toBeFalsy();
    expect(component.fittingRotation).toBe('');
    expect(component.connectSize).toBe('');
    expect(component.imageDescriptionChanged).toBe('');
    expect(component.alternateDescriptionChanged).toBe('');
    expect(component.isNominalSize).toBeFalsy();
    expect(component.optionsKeyOne).toEqual([GlobalConstants.NoValue]);
    expect(component.optionsKeyTwo).toEqual([GlobalConstants.NoValue]);
    expect(component.optionsKeyThree).toEqual([GlobalConstants.NoValue]);
    expect(component.items).toEqual([ { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3' } ]);
    expect(component.selectedValueMap).toEqual([ { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3' } ]);
  })

  it('should set selectedModifier and return modifiers', () => {
    // Arrange
    const item = new ElectricalSettingsShortcutInformation();
    item.modifiers = 'test';

    // Act
    const result = component.setDefaultModifier(item);

    // Assert
    expect(result).toBe('test');
    expect(item.defaultModifier).toBe('test');
  });

  it('should set selectedKey1 and return key1', () => {
    // Arrange
    const item = new ElectricalSettingsShortcutInformation();
    item.key1 = 'test';

    // Act
    const result = component.setDefaultKeyOne(item);

    // Assert
    expect(result).toBe('test');
    expect(item.defaultKey1).toBe('test');
  });

  it('should set selectedKey2 and return key2', () => {
    // Arrange
    const item = new ElectricalSettingsShortcutInformation();
    item.key2 = 'test';

    // Act
    const result = component.setDefaultKeyTwo(item);

    // Assert
    expect(result).toBe('test');
    expect(item.defaultKey2).toBe('test');
  });

  it('should return true if element is invalid', () => {
    // Arrange
    const item: ElectricalSettingsShortcutInformation = {
      optionMenu: 'TEST',
      modifiers: 't1',
      key1: 't2',
      key2: 't3'
    };
    component.invalidElements = [{ element: 'test', message: 'lala' }];

    // Act
    const result = component.isElementInvalid(item);

    // Assert
    expect(result).toBeTruthy();
  });

  it('should return false if element is not invalid', () => {
    // Arrange
    const item: ElectricalSettingsShortcutInformation = {
      optionMenu: 'TEST1',
      modifiers: 't1',
      key1: 't2',
      key2: 't3'
    };
    component.invalidElements = [{ element: 'test', message: 'lala' }];

    // Act
    const result = component.isElementInvalid(item);

    // Assert
    expect(result).toBeFalsy();
  });

  it('should set isEnableTooltips to true', () => {
    // Arrange
    component.isEnableTooltips = false;

    // Act
    component.onEnableTooltipClick();

    // Assert
    expect(component.isEnableTooltips).toBeTruthy();
  });

  it('should set isEnableTooltips to false', () => {
    // Arrange
    component.isEnableTooltips = true;

    // Act
    component.onEnableTooltipClick();

    // Assert
    expect(component.isEnableTooltips).toBeFalsy();
  });

  it('should set isWorksharingAlerts to true', () => {
    // Arrange
    component.isWorksharingAlerts = false;

    // Act
    component.onWorksharingClick();

    // Assert
    expect(component.isWorksharingAlerts).toBeTruthy();
  });

  it('should set isWorksharingAlerts to false', () => {
    // Arrange
    component.isWorksharingAlerts = true;

    // Act
    component.onWorksharingClick();

    // Assert
    expect(component.isWorksharingAlerts).toBeFalsy();
  });

  it('should set isEditDelete to true', () => {
    // Arrange
    component.isEditDeleteAddFitting = false;

    // Act
    component.onEditDeleteAddFittingClick( );

    // Assert
    expect(component.isEditDeleteAddFitting).toBeTruthy();
  });

  it('should set isEditDelete to false', () => {
    // Arrange
    component.isEditDeleteAddFitting = true;

    // Act
    component.onEditDeleteAddFittingClick();

    // Assert
    expect(component.isEditDeleteAddFitting).toBeFalsy();
  });

  it('should set isNominalSize to true', () => {
    // Arrange
    component.isNominalSize = false;

    // Act
    component.onNominalSizeClick();

    // Assert
    expect(component.isNominalSize).toBeTruthy();
  });

  it('should set isNominalSize to false', () => {
    // Arrange
    component.isNominalSize = true;

    // Act
    component.onNominalSizeClick();

    // Assert
    expect(component.isNominalSize).toBeFalsy();
  });

  it('should set fittingRotation with 4 decimals of the event target value', () => {
    // Arrange
    const mockEvent = { target: { value: '9.4432' } } as unknown as Event;

    // Act
    component.onFittingRotationChange(mockEvent);

    // Assert
    expect(component.fittingRotation).toBe('9.4432');
  });

  it('should set fittingRotation null if the event target value has more than 4 decimals', () => {
    // Arrange
    const mockEvent = { target: { value: '9.44324' } } as unknown as Event;

    // Act
    component.onFittingRotationChange(mockEvent);

    // Assert
    expect(component.fittingRotation).toBeNull();
  });

  it('should set connectSize with 4 decimals of the event target value', () => {
    // Arrange
    const mockEvent = { target: { value: '8.4432' } } as unknown as Event;

    // Act
    component.onConnectSizeChange(mockEvent);

    // Assert
    expect(component.connectSize).toBe('8.4432');
  });

  it('should set connectSize null if the event target value has more than 4 decimals', () => {
    // Arrange
    const mockEvent = { target: { value: '8.44324' } } as unknown as Event;

    // Act
    component.onConnectSizeChange(mockEvent);

    // Assert
    expect(component.connectSize).toBeNull();
  });

  it('should set imageDescriptionChanged to the value of the event', () => {
    // Arrange
    const mockEvent = { value: 'Test description' };

    // Act
    component.onImageDescritpionChanged(mockEvent);

    // Assert
    expect(component.imageDescriptionChanged).toBe('Test description');
  });

  it('should set alternateDescriptionChanged  to the value of the event', () => {
    // Arrange
    const mockEvent = { value: 'Test description1' };

    // Act
    component.onAlternateDescritpionChanged(mockEvent);

    // Assert
    expect(component.alternateDescriptionChanged).toBe('Test description1');
  });

  it('should update selectedValueMap correctly with the modifiers', () => {
    // Arrange
    const item: ElectricalSettingsShortcutInformation = {
      optionMenu: 'test',
      modifiers: 't1',
      key1: 't2',
      key2: 't3'
    };
    const key = 'modifiers';
    const event = { value: 'newValue' };
    component.selectedValueMap = [ { optionMenu: 'test', modifiers: 'oldValue', key1: '', key2: '' } ];

    // Act
    component.onValueChanged(key, item, event);

    // Assert
    expect(component.selectedValueMap[0]).toEqual({
      optionMenu: item.optionMenu,
      modifiers: event.value,
      key1: '',
      key2: ''
    });
  });

  it('should update selectedValueMap correctly with key1', () => {
    // Arrange
    const item: ElectricalSettingsShortcutInformation = {
      optionMenu: 'test',
      modifiers: 't1',
      key1: 't2',
      key2: 't3'
    };
    const key = 'keyOne';
    const event = { value: 'newValue' };
    component.selectedValueMap = [ { optionMenu: 'test', modifiers: '', key1: 'oldValue', key2: '' } ];

    // Act
    component.onValueChanged(key, item, event);

    // Assert
    expect(component.selectedValueMap[0]).toEqual({
      optionMenu: item.optionMenu,
      modifiers: '',
      key1: event.value,
      key2: ''
    });
  });

  it('should update selectedValueMap correctly with key2', () => {
    // Arrange
    const item: ElectricalSettingsShortcutInformation = {
      optionMenu: 'test',
      modifiers: 't1',
      key1: 't2',
      key2: 't3'
    };
    const key = 'keyTwo';
    const event = { value: 'newValue' };
    component.selectedValueMap = [ { optionMenu: 'test' , modifiers: '', key1: '', key2: 'oldValue' } ];

    // Act
    component.onValueChanged(key, item, event);

    // Assert
    expect(component.selectedValueMap[0]).toEqual({
      optionMenu: item.optionMenu,
      modifiers: '',
      key1: '',
      key2: event.value
    });
  });

  it('should return immediately if event.value is Modifier', () => {
    // Arrange
    const item = { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3' };
    component.isRevertButtonClicked = true;
    component.selectedValueMap[item.optionMenu] = item;

    // Act
    component.onValueChanged('modifiers', item, { value: 'Modifier' });

    // Assert
    expect(component.selectedValueMap['test'].modifiers).toBe('t1');
  });

  it('should set the selected value map modifier with the default value', () => {
    // Arrange
    const item = { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3', defaultModifier: '' };
    item.defaultModifier = 'test1'
    component.selectedValueMap = [item];

    // Act
    component.onValueChanged('test', item, { value: 'newValue' });

    // Assert
    expect(component.selectedValueMap[0].modifiers).toBe('test1');
  });

  it('should set the selected value map key1 with the default value', () => {
    // Arrange
    const item = { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3', defaultKey1: '' };
    item.defaultKey1 = 'test2'
    component.selectedValueMap = [item];

    // Act
    component.onValueChanged('test', item, { value: 'newValue' });

    // Assert
    expect(component.selectedValueMap[0].key1).toBe('test2');
  });

  it('should set the selected value map key2 with the default value', () => {
    // Arrange
    const item = { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3', defaultKey2: '' };
    item.defaultKey2 = 'test3'
    component.selectedValueMap = [item];

    // Act
    component.onValueChanged('test', item, { value: 'newValue' });

    // Assert
    expect(component.selectedValueMap[0].key2).toBe('test3');
  });

  it('should add a menu option to selectedValueMap if it does not exist', () => {
    // Arrange
    const item = { optionMenu: 'test 1', modifiers: 't1', key1: 't2', key2: '' };
    component.selectedValueMap = [];
    const key = GlobalConstants.KeyOne;
    const event = { value: 'newValue' };

    // Act
    component.onValueChanged(key, item, event);

    // Assert
    expect(component.selectedValueMap.length).toBe(1);
  });

  it('should reset messages for duplicates if no longer duplicates', () => {
    // Arrange
    const item = { optionMenu: 'test 1', modifiers: 't1', key1: 't2', key2: '' };
    component.invalidElements = [
      { element: 'test 1', message: GlobalConstants.KeyCombinationAlreadyAssigned },
      { element: 'test 2', message: GlobalConstants.KeyCombinationAlreadyAssigned }
    ];
    component.selectedValueMap = [
      { optionMenu: 'test 1', modifiers: 't1', key1: 't2', key2: '' },
      { optionMenu: 'test 2', modifiers: 't1', key1: 't2', key2: '' }
    ];
    const key = GlobalConstants.KeyOne;
    const event = { value: 'newValue' };

    // Act
    component.onValueChanged(key, item, event);

    // Assert
    expect(component.invalidElements.length).toBe(0);
  });

  it('should not reset messages for duplicates if still duplicates', () => {
    // Arrange
    const item = { optionMenu: 'test 1', modifiers: 't1', key1: 't2', key2: '' };
    component.invalidElements = [
      { element: 'test 1', message: GlobalConstants.KeyCombinationAlreadyAssigned },
      { element: 'test 2', message: GlobalConstants.KeyCombinationAlreadyAssigned },
      { element: 'test 3', message: GlobalConstants.KeyCombinationAlreadyAssigned }
    ];
    component.selectedValueMap = [
      { optionMenu: 'test 1', modifiers: 't1', key1: 't2', key2: '' },
      { optionMenu: 'test 2', modifiers: 't1', key1: 't2', key2: '' },
      { optionMenu: 'test 3', modifiers: 't1', key1: 't2', key2: '' }
    ];
    const key = GlobalConstants.KeyOne;
    const event = { value: 'newValue' };

    // Act
    component.onValueChanged(key, item, event);

    // Assert
    expect(component.invalidElements.length).toBe(2);
  });

  it('should set activeTab to the detail of the event', () => {
    // Arrange
    const mockEvent = { detail: 'Test tab' };

    // Act
    component.onTabChange(mockEvent);

    // Assert
    expect(component.activeTab).toBe('Test tab');
  });

  it('should set errorMessage to the message of the matching element', () => {
    // Arrange
    const item = { optionMenu: 'test', modifiers: 't1', key1: 't2', key2: 't3' };
    component.invalidElements = [
      { element: 'Other', message: 'Other message' },
      { element: 'Test', message: 'Test message' },
    ];

    // Act
    component.showErrorMessage(item);

    // Assert
    expect(component.errorMessage).toBe('Test message');
  });

  it('should not change errorMessage if no matching element is found', () => {
    // Arrange
    const item = { optionMenu: 'test-lala', modifiers: 't1', key1: 't2', key2: 't3' };
    component.invalidElements = [
      { element: 'Other', message: 'Other message' },
      { element: 'Test', message: 'Test message' },
    ];
    component.errorMessage = 'Initial message';

    // Act
    component.showErrorMessage(item);

    // Assert
    expect(component.errorMessage).toBe('Initial message');
  });

  it('should close the alert', () => {
    // Arrange
    component.isAlertVisible = true;
    jest.spyOn(facade, 'onWindowResize');

    // Act
    component.onDismissClick();

    // Assert
    expect(component.isAlertVisible).toBeFalsy();
    expect(facade.onWindowResize).toHaveBeenCalled();
  });

  it('should have settings error code if activeTab is Keyboard Shortcuts', () => {
    // Arrange
    const shortcuts: ElectricalSettingsStatusResult = {
      result: [
        { settingName: 'Test 1', returnCodes: ElectricalSettingsReturnCodes.KeyCombinationAnotherApplication, applicationName: 'Test' },
        { settingName: 'Test 2', returnCodes: ElectricalSettingsReturnCodes.KeyCombinationExistInRevit, applicationName: 'Test' }
      ]
    }
    const item = { optionMenu: 'test-lala', modifiers: 't1', key1: 't2', key2: 't3' };
    component.activeTab = 'Keyboard Shortcuts';
    component.selectedValueMap[item.modifiers] = item;
    jest.spyOn(facade, 'getInvalidShortcuts').mockReturnValue(concat(of({ result: [] }), of(shortcuts)));
    
    // Act
    component.onApplyClick();

    // Assert
    expect(component.isRevertButtonClicked).toBeFalsy();
    expect(component.isApplyButtonClicked).toBeTruthy();
    expect(facade.getInvalidShortcuts).toHaveBeenCalled();
    expect(component.invalidElements).toContainEqual({ element: 'Test 2', message: GlobalConstants.KeyCombinationExistInRevit });
  });

  it('should not have settings error code if activeTab is Keyboard Shortcuts', () => {
    // Arrange
    const item = { optionMenu: 'test-lala', modifiers: 't1', key1: 't2', key2: 't3' };
    component.activeTab = 'Keyboard Shortcuts';
    component.selectedValueMap[item.modifiers] = item;
    jest.spyOn(facade, 'getInvalidShortcuts').mockReturnValue(concat(of({ result: [] }), of({ result: [] })));
    jest.spyOn(facade, 'onWindowResize');
    
    // Act
    component.onApplyClick();

    // Assert
    expect(component.isRevertButtonClicked).toBeFalsy();
    expect(component.isApplyButtonClicked).toBeTruthy();
    expect(facade.getInvalidShortcuts).toHaveBeenCalled();
    expect(component.isAlertVisible).toBeTruthy();
    expect(facade.onWindowResize).toHaveBeenCalled();
  });

  it('should set option in invalidElements if duplicated shortcuts when apply changes in Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = GlobalConstants.KeyboardShortcuts
    component.selectedValueMap = [ 
      { optionMenu: 'test 1', modifiers: 'k1', key1: 'k2', key2: '' } ,
      { optionMenu: 'test 2', modifiers: 'k1', key1: 'k2', key2: '' }
    ];

    // Act
    component.onApplyClick();

    // Assert
    expect(component.invalidElements).toEqual([
      { element: 'test 1', message: GlobalConstants.KeyCombinationAlreadyAssigned },
      { element: 'test 2', message: GlobalConstants.KeyCombinationAlreadyAssigned }
    ]);
  })

  it('should set option in invalidElements if modifier empty and key1/key2 not empty when apply changes in Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = GlobalConstants.KeyboardShortcuts;
    component.selectedValueMap = [ 
      { optionMenu: 'test', modifiers: '', key1: 'k2', key2: '' } 
    ];

    // Act
    
    component.onApplyClick();

    // Assert
    expect(component.invalidElements).toEqual([
      { element: 'test', message: GlobalConstants.ModifierNotFound + 'test'}
    ]);
  })

  it('should set option in invalidElements if key1 empty and modifier not empty when apply changes in Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = GlobalConstants.KeyboardShortcuts;
    component.selectedValueMap = [ 
      { optionMenu: 'test', modifiers: 'k1', key1: '', key2: '' } 
    ];

    // Act
    
    component.onApplyClick();

    // Assert
    expect(component.invalidElements).toEqual([
      { element: 'test', message: GlobalConstants.Key1NotFound + 'test'}
    ]);
  })

  it('should set option in invalidElements if modifier and key1 have the same values when apply changes in Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = GlobalConstants.KeyboardShortcuts;
    component.selectedValueMap = [ 
      { optionMenu: 'test', modifiers: 'k1', key1: 'k1', key2: '' } 
    ];

    // Act
    component.onApplyClick();

    // Assert
    expect(component.invalidElements).toEqual([
      { element: 'test', message: GlobalConstants.DuplicateModifiersKey1}
    ]);
  })

  it('should set option in invalidElements if modifier and key2 have the same values when apply changes in Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = GlobalConstants.KeyboardShortcuts;
    component.selectedValueMap = [ 
      { optionMenu: 'test', modifiers: 'k1', key1: 'k2', key2: 'k1' } 
    ];

    // Act
    component.onApplyClick();

    // Assert
    expect(component.invalidElements).toEqual([
      { element: 'test', message: GlobalConstants.DuplicateModifiersKey2}
    ]);
  })

  it('should set option in invalidElements if key1 and key2 have the same values when apply changes in Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = GlobalConstants.KeyboardShortcuts;
    component.selectedValueMap = [ 
      { optionMenu: 'test', modifiers: 'k2', key1: 'k1', key2: 'k1' } 
    ];

    // Act
    component.onApplyClick();

    // Assert
    expect(component.invalidElements).toEqual([
      { element: 'test', message: GlobalConstants.DuplicateKey1Key2}
    ]);
  })

  it('should set properties, build electricalSettingsChanges, and call applyPreferences if activeTab is not Keyboard Shortcuts', () => {
    // Arrange
    component.activeTab = 'Other';
    component.isEnableTooltips = true;
    component.alternateDescriptionChanged = 'Test';
    component.connectSize = 'Test';
    component.isEditDeleteAddFitting = true;
    component.imageDescriptionChanged = 'Test';
    component.fittingRotation = 'Test';
    component.isWorksharingAlerts = true;
    component.isNominalSize = true;

    jest.spyOn(facade, 'onWindowResize');
    const spy1 = jest.spyOn(localStorage, 'removeItem');
    const spy2 = jest.spyOn(facade, 'updateLocalStorage');

    // Act
    component.onApplyClick();

    // Assert
    expect(spy1).toHaveBeenCalledWith(GlobalConstants.IS_TOOLTIP_ON);
    expect(spy2).toHaveBeenCalledWith(GlobalConstants.IS_TOOLTIP_ON, true);
    expect(spy1).toHaveBeenCalledWith(GlobalConstants.ELECTRICAL_SETTINGS_SAVE_SUCCESS);
    expect(spy2).toHaveBeenCalledWith(GlobalConstants.ELECTRICAL_SETTINGS_SAVE_SUCCESS, 'true');
    expect(component.isRevertButtonClicked).toBeFalsy();
    expect(component.isApplyButtonClicked).toBeTruthy();
    expect(facade.applyPreferences).toHaveBeenCalled();
  });

  it('should reset selectedValueMap, clear item properties, and set isRevertButtonClicked to true', () => {
    // Arrange
    const item = { optionMenu: 'test-lala', modifiers: 't1', key1: 't2', key2: 't3' };
    component.selectedValueMap = [item];
    component.items = [
      { optionMenu: 'test-lala', modifiers: 'oldValue', key1: 'oldValue', key2: 'oldValue' },
      { optionMenu: 'test-lala', modifiers: 'oldValue', key1: 'oldValue', key2: 'oldValue' },
    ];
    component.isRevertButtonClicked = false;

    // Act
    component.onRevertClick();

    // Assert
    expect(component.selectedValueMap).toEqual([{ optionMenu: 'test-lala', modifiers: '', key1: '', key2: '' }]);
    component.items.forEach(item => {
      expect(item.modifiers).toBe('');
      expect(item.key1).toBe('');
      expect(item.key2).toBe('');
      expect(item.defaultModifier).toBe('');
      expect(item.defaultKey1).toBe('');
      expect(item.defaultKey2).toBe('');
    });
    expect(component.isApplyButtonClicked).toBeFalsy();
    expect(component.isRevertButtonClicked).toBeTruthy();
  });

  it('should set visible to false and emit close event when closeWindow is called', () => {
    // Arrange
    const fixture = TestBed.createComponent(ElectricalSettingsComponent);
    const component = fixture.componentInstance;
    jest.spyOn(component.close, 'emit');

    // Act
    component.closeWindow();

    // Assert
    expect(component.close.emit).toHaveBeenCalled();
    expect(acrylicSurfaceService.hide).toHaveBeenCalled();
  });

  it('should return true for releaseVersion "12.0" (smaller than "12.0.2")', () => {
    // Arrange
    component.releaseVersion = '12.0';

    // Act
    const result = component.isVersionSmaller();

    // Assert
    expect(result).toBeTruthy(); // "12.0" is smaller than "12.0.2"
  });

  it('should return false for releaseVersion "12.1" (greater than "12.0.2")', () => {
    // Arrange
    component.releaseVersion = '12.1';

    // Act
    const result = component.isVersionSmaller();

    // Assert
    expect(result).toBeFalsy(); // "12.1" is greater than "12.0.2"
  });

  it('should return false for releaseVersion "12.0.2" (equal to "12.0.2")', () => {
    // Arrange
    component.releaseVersion = '12.0.2';

    // Act
    const result = component.isVersionSmaller();

    // Assert
    expect(result).toBeFalsy(); // "12.0.2" is equal to "12.0.2"
  });
});