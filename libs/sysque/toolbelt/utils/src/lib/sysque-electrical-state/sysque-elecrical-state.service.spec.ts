/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { SysQueStateService } from './sysque-elecrical-state.service';
import { SysqueElectricalState } from '../../../../../toolbelt/feature/src/lib/models/sysque-electrical-state';


describe('SysQueStateService', () => {
  let service: SysQueStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SysQueStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get electrical state', () => {
    const state: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicPerpetualAndOutOfSubs: false
    };
    service.setElectricalState(state);
    const retrievedState = service.getElectricalState();
    expect(retrievedState).toEqual(state);
  });

  it('should update property in electrical state', () => {
    const initialState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicPerpetualAndOutOfSubs: false
    };
    service.setElectricalState(initialState);
    const newValue = true;
    service.updateProperty('isHangerNeeded', newValue);
    const updatedState = service.getElectricalState();
    expect(updatedState.isHangerNeeded).toEqual(newValue);
  });

  it('should set and get manage source state', () => {
    const state: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicPerpetualAndOutOfSubs: false
    };
    service.setManageSrcState(state);
    const retrievedState = service.getManageSrcState();
    expect(retrievedState).toEqual(state);
  });

  it('should set and get manage destination state', () => {
    const state: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicPerpetualAndOutOfSubs: false
    };
    service.setManageDestState(state);
    const retrievedState = service.getManageDestState();
    expect(retrievedState).toEqual(state);
  });

  it('should update property in manage source state', () => {
    const initialState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicPerpetualAndOutOfSubs: false
    };
    service.setManageSrcState(initialState);
    const newValue = true;
    service.updateSrcProperty('isHangerNeeded', newValue);
    const updatedState = service.getManageSrcState();
    expect(updatedState.isHangerNeeded).toEqual(newValue);
  });

  it('should update property in manage destination state', () => {
    const initialState: SysqueElectricalState = {
      systemList: [],
      categoryList: [],
      fittingList: [],
      selectedCategory: '',
      selectedSystem: '',
      checkBoxConfigs: [],
      isHangerNeeded: false,
      isCableTrayClearanceNeeded: false,
      showCategoryList: false,
      showAddFittingBtn: false,
      isCableTrayClearance: false,
      onlyFittingProcess: false,
      processingEnabled: undefined,
      showNonStandard: undefined,
      cableTrayNumberText: [],
      projectName: '',
      projectAndPanelName: [],
      wirefillSpec: '',
      panelName: '',
      releaseVersion: '',
      isLicPerpetualAndOutOfSubs: false
    };
    service.setManageDestState(initialState);
    const newValue = true;
    service.updateDestProperty('isHangerNeeded', newValue);
    const updatedState = service.getManageDestState();
    expect(updatedState.isHangerNeeded).toEqual(newValue);
  });
});