import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CableSeparateCpcComponent } from './cable-separate-cpc.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CableFacade, SeparateCpcConductor, SeparateCpcConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('CableSeparateCpcComponent', () => {
  let component: CableSeparateCpcComponent;
  let fixture: ComponentFixture<CableSeparateCpcComponent>;
  
  // Define calculation results and available options at class level
  const calculationResults = { actualSize: 10 };
  const availableSizeOptions = [
    { value: 1, displayValue: '1 mm²', available: true, notAvailableReason: null },
    { value: 2, displayValue: '2.5 mm²', available: true, notAvailableReason: null },
    { value: 10, displayValue: '10 mm²', available: true, notAvailableReason: null }
  ];
  
  let sepCpc: SeparateCpcConductor = { isAuto: true, isUsed: true, sizeId: 1 };
  let sepCpcOpts: SeparateCpcConductorOptions = { 
    isAuto: {available: true, notAvailableReason: ""}, 
    isInteractable: true,
    unInteractableReason: '',
    isUsed: {available: true, notAvailableReason: ""},
    sizeId: {available: true, availableOptions: availableSizeOptions, notAvailableReason: ""},
    cpcSizeCalculationResults: calculationResults
  };

  let cableFacade: Partial<CableFacade> = {
    separateCpc$: of(sepCpc),
    separateCpcOpts$: of(sepCpcOpts),
    inputEnabledSignal: signal(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CableSeparateCpcComponent, TranslocoTestingModule.forRoot({
        langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
      })],
      providers: [{provide: CableFacade, useValue: cableFacade},
        provideZoneChangeDetection()
      ]
    });
    fixture = TestBed.createComponent(CableSeparateCpcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getDisplayedSize', () => {
    it('should return -1 if settings is undefined', () => {
      expect(component.getDisplayedSize(undefined, undefined)).toBe(-1);
    });

    it('should return sizeId when options.sizeId is available and isAuto=false', () => {
      const validSepCpc: SeparateCpcConductor = { isAuto: false, isUsed: true, sizeId: 2.5 };
      expect(component.getDisplayedSize(validSepCpc, sepCpcOpts)).toBe(2.5);
    });

    it('should return calculated size from options when settings is isAuto=true', () => {
      const autoSepCpc: SeparateCpcConductor = { isAuto: true, isUsed: true, sizeId: 1 };
      expect(component.getDisplayedSize(autoSepCpc, sepCpcOpts)).toBe(10);
    });

    it('should return sizeId when isAuto=true but no calculationResults available', () => {
      const optsWithoutCalcSize: SeparateCpcConductorOptions = {
        ...sepCpcOpts,
        cpcSizeCalculationResults: undefined
      };
      const validSepCpc: SeparateCpcConductor = { isAuto: true, isUsed: true, sizeId: 2.5 };
      expect(component.getDisplayedSize(validSepCpc, optsWithoutCalcSize)).toBe(2.5);
    });
  });
});
