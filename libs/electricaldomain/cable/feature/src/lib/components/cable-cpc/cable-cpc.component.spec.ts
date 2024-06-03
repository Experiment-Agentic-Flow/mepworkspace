import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableCpcComponent } from './cable-cpc.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CableFacade, Cpc, CpcOptions, SeparateCpcConductor, SeparateCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('CableCpcComponent', () => {
  let component: CableCpcComponent;
  let fixture: ComponentFixture<CableCpcComponent>;
  let sepCpc : SeparateCpcConductor = { isAuto : true, isUsed : true, sizeId : 1 };
  let sepCpcOpts : SeparateCpcConductorOptions = { isAuto: {available: true, notAvailableReason: ""}, 
                                                   isInteractable: true,
                                                   unInteractableReason: '',
                                                   isUsed: {available: true, notAvailableReason: ""},
                                                  sizeId: {available: true, availableOptions: [], notAvailableReason: ""} }
  let cpc: Cpc = {
    sheathedConductor: {isUsed: true},
    armouredConductor: { isUsed: true },
    earthConductor: { isUsed: false },
    integralConductor: { isUsed: true },
    metallicConduit: { isUsed: false },
    metallicTrunking: { isUsed: false },
    separateConductor: sepCpc
  };
  let cpcOpts: CpcOptions = {
    sheathedConductor: {isUsed: { available: true, notAvailableReason: "" } },
    armouredConductor: { isUsed: { available: true, notAvailableReason: "" } },
    earthConductor: { isUsed: { available: false, notAvailableReason: "" } },
    integralConductor: { isUsed: { available: true, notAvailableReason: "" }, isInteractable: true, unInteractableReason: "" },
    metallicConduit: { isUsed: { available: false, notAvailableReason: "" } },
    metallicTrunking: { isUsed: { available: false, notAvailableReason: "" } },
    separateConductor: sepCpcOpts
  }
  let cableFacade: Partial<CableFacade> = {
    cpc$: of(cpc),
    cpcOpts$: of(cpcOpts),
    areNoneChecked(cpc, cpcOpts) {
        return false;
    },
    isSepAndIntChecked(cpc, cpcOpts) {
        return false;
    },
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      
      imports: [CableCpcComponent,
        TranslocoTestingModule.forRoot({ langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } })
      ],
      providers: [{ provide: CableFacade, useValue: cableFacade}],
      schemas:[NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(CableCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
