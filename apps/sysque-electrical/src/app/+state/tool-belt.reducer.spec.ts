/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { MockStore } from '@ngrx/store/testing';
import { ToolBeltState, toolbeltReducer, initialState  } from './tool-belt.reducer';
import { ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemDef, HangerSpecification } from '../../../../../libs/sysque/toolbelt/data-access/src'
import { InitializeHangerSpecificationsSuccess, InitializeSystemDefSuccess, InitializeToolbeltAccordionGroupsSuccess } from './toolbelt.actions';


describe('ToolBelt Reducer', () => {
  let store: MockStore<ToolBeltState>;
  let state: ToolBeltState;


  beforeEach(() => {
    state = initialState;

  });

  it('should return the previous state', () => {

    const result = toolbeltReducer(state,{type:'NO ACTION'});

    expect(result).toBe(state);
  });


  
  it('should handle InitializeSystemDefSuccess', () => {
    const systemDef: SystemDef[] = [{
      name: '',
      unit: '',
      id: '',
      systemShape: '',
      systemUniqueId: '',
      hangerDisabledFor: '',
      isClearence: '',
      fittings: []
    }];
    const action = InitializeSystemDefSuccess(
        {systemDef:  systemDef });
    const result = toolbeltReducer(state, action);
    expect(result.systemDef).toEqual(systemDef);
  });

  it('should handle InitializeHangerSpecificationsSuccess', () => {
    const hangerSpecifications:HangerSpecification[] = [{
      specId: '',
      id: '',
      type: '',
      unit: '',
      path: '',
      name: '',
      systemName: '',
      diameter: '',
      depth: '',
      width: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      errHangRodLen: '',
      errHangColor: '',
      rodDia: '',
      noOverride: ''
    }];
    const action = InitializeHangerSpecificationsSuccess(
          { hangerSpecifications:hangerSpecifications });
    const result = toolbeltReducer(state, action);

    expect(result.hangerSpecifications).toEqual(hangerSpecifications);
  });

  it('should handle InitializeToolbeltAccordionGroupsSuccess', () => {
    const gr = {
      key: "workspace",
      keyIcon: "icon",
      apps:["electrical"],
      items:[]
    }
    const accordionGroups:ToolGroup[] = [gr];
    const action = InitializeToolbeltAccordionGroupsSuccess({ accordionGroups });
    const result = toolbeltReducer(state, action);

    expect(result.accordionGroups).toEqual(accordionGroups);
  });

});
