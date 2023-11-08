/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { ToolbeltEffects } from './toolbelt-effects';
import { DataInitializerService } from '../../../../utils/src/lib/data-initializer.service';
import { BackendService } from '../../../../utils/src/lib/backend.service';
import { initialState } from './tool-belt.reducer';
import { InitializeHangerSpecifications, InitializeHangerSpecificationsSuccess, InitializeSystemDef, InitializeSystemDefSuccess, InitializeToolbeltAccordionGroups, InitializeToolbeltAccordionGroupsSuccess, sendClosePopupAction, sendClosePopupActionSuccess, sendPopupRoutingAction, sendPopupRoutingActionSuccess } from './toolbelt.actions';
import { ToolGroup } from '../models/tool-item-group';

describe('ToolbeltEffects', () => {
  let actions$: Observable<any>;
  let effects: ToolbeltEffects;
  const dataInitializerService = <DataInitializerService>{};
  const backendService = <BackendService>{};
  dataInitializerService.InitializeToolbeltAccordionGroupsFromJson = jest.fn(() => of([ {
    key: "test",
    keyIcon: "test",
    apps: [],
    items: []
} ] as ToolGroup[]));

dataInitializerService.InitializeSystemDefFromJson = jest.fn(() => of([{
    name: "test",
    unit: "test",
    id: "test",
    systemShape: "test",
    systemUniqueId: "test",
    hangerDisabledFor: "test",
    isClearence: "test",
    fittings: [],
    InVisibility: "test",
    IsHangerNeeded: "test",
} ] ));

dataInitializerService.InitializeHangerSpecificationFromJson = jest.fn(() => of([{
    specId:           "test",
    id:               "test",
    type:             "test",
    unit:             "test",
    path:             "test",
    name:             "test",
    systemName:       "test",
    diameter:         "test",
    depth:            "test",
    width:            "test",
    spacing:          "test",
    distFromFittings: "test",
    distFromCoupling: "test",
    distFromBeam:     "test",
    errHangRodLen:    "test",
    errHangColor:     "test",
    rodDia:           "test",
    noOverride:       "test",
}]));

backendService.sendPopupRouting = jest.fn(() => of("ok") );
backendService.sendClosePopupAction = jest.fn(() => of("ok") );



  beforeEach(() => {


    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],

      providers: [
        ToolbeltEffects,
        provideMockActions(() => actions$),
        { provide: DataInitializerService, use: dataInitializerService },
        { provide: BackendService, use: backendService },

        provideMockStore({ initialState }),
      ],
    });

    effects = TestBed.inject(ToolbeltEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should populate groups', () => {
    actions$ = of(InitializeToolbeltAccordionGroups);
    const spy = jest.spyOn(dataInitializerService, 'InitializeToolbeltAccordionGroupsFromJson');
    effects.InitializeToolbeltAccordionGroups.subscribe((res) => {
      expect(res).toEqual(InitializeToolbeltAccordionGroupsSuccess({ accordionGroups: res.accordionGroups }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should populate systemdef', () => {
    actions$ = of(InitializeSystemDef);
    const spy = jest.spyOn(dataInitializerService, 'InitializeSystemDefFromJson');
    effects.InitializeSystemDefFromJson$.subscribe((res) => {
      expect(res).toEqual(InitializeSystemDefSuccess({ systemDef: res.systemDef }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });



  it('should populate Hanger Specifications', () => {
    actions$ = of(InitializeHangerSpecifications);
    const spy = jest.spyOn(dataInitializerService, 'InitializeHangerSpecificationFromJson');
    effects.InitializeHangerSpecifications$.subscribe((res) => {
      expect(res).toEqual(InitializeHangerSpecificationsSuccess({ hangerSpecifications: res.hangerSpecifications }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });



  it('should send routing', () => {
    actions$ = of(sendPopupRoutingAction);
    const spy = jest.spyOn(backendService, 'sendPopupRouting');
    effects.SendPopupRoutingAction$.subscribe((res) => {
      expect(res).toEqual(sendPopupRoutingActionSuccess({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });


  it('should send close popup', () => {
    actions$ = of(sendClosePopupAction);
    const spy = jest.spyOn(backendService, 'sendClosePopupAction');
    effects.SendClosePopupAction$.subscribe((res) => {
      expect(res).toEqual(sendClosePopupActionSuccess({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
