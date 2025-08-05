import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableSeparateCpcComponent } from './cable-separate-cpc.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, SeparateCpcConductor, SeparateCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal } from '@angular/core';

describe('CableSeparateCpcComponent', () => {
  let component: CableSeparateCpcComponent;
  let fixture: ComponentFixture<CableSeparateCpcComponent>;
  let sepCpc : SeparateCpcConductor = { isAuto : true, isUsed : true, sizeId : 1 };
  let sepCpcOpts : SeparateCpcConductorOptions = { isAuto: {available: true, notAvailableReason: ""}, 
                                                   isInteractable: true,
                                                   unInteractableReason: '',
                                                   isUsed: {available: true, notAvailableReason: ""},
                                                  sizeId: {available: true, availableOptions: [], notAvailableReason: ""} }

  let cableFacade : Partial<CableFacade> = {
    separateCpc$ : of(sepCpc),
    separateCpcOpts$ : of(sepCpcOpts),
    inputEnabledSignal: signal(true),
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableSeparateCpcComponent, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{provide: CableFacade, useValue: cableFacade}]
    });
    fixture = TestBed.createComponent(CableSeparateCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
