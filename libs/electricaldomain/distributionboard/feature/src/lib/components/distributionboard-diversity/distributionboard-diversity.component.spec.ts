import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule } from '@ngrx/store';

import { MockService } from 'ng-mocks';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { DistributionboardDiversityComponent } from './distributionboard-diversity.component';

describe('DistributionboardDiversityComponent', () => {
  let component: DistributionboardDiversityComponent;
  let fixture: ComponentFixture<DistributionboardDiversityComponent>;

  let manualDiversityNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 2,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  let loadNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 1,
    maxValue: 10000,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 1,
    additionalInfo: '',
  };
  let powerFactorNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 1,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };
  let thirdHarmoniocNumberOptions = {
    available: true,
    notAvailableReason: '',
    minValue: 0,
    maxValue: 100,
    minValueInclusive: true,
    maxValueInclusive: true,
    decimalPlaces: 2,
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  };

  let diversityOptions = {
    diversityBreakdownByPhase: {
      threePhaseOrSinglePhaseA: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions,
      },
      singlePhaseB: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions,
      },
      singlePhaseC: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions,
      },
    },
  };

  let diversity = {
    diversityMode: DiversityMode.DefineLoad,
    lockManualDiversity: false,
    lockDefinedLoads: true,
    diversityBreakdownByPhase: {
      threePhaseOrSinglePhaseA: {
        manualDiversity: 1,
        loadCurrent: 10,
        powerFactor: 0.1,
        thirdHarmonic: 75,
      },
      singlePhaseB: {
        manualDiversity: 1,
        loadCurrent: 4,
        powerFactor: 0.4,
        thirdHarmonic: 15,
      },
      singlePhaseC: {
        manualDiversity: 1,
        loadCurrent: 89,
        powerFactor: 0.2,
        thirdHarmonic: 25,
      },
    },
  };

  const dbFacadeStub = MockService(DistributionBoardFacade);
  dbFacadeStub.diversity$ = of(diversity);
  dbFacadeStub.diversityOptions$ = of(diversityOptions);
  dbFacadeStub.isInputEnabledSignal = signal<boolean>(true);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DistributionboardDiversityComponent,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub }, provideZoneChangeDetection()],
    }).compileComponents();

    TestBed.runInInjectionContext(() => {
      fixture = TestBed.createComponent(DistributionboardDiversityComponent);
      component = fixture.componentInstance;
      jest.spyOn(component, 'isInputEnabledSignal').mockReturnValue(true);
      fixture.detectChanges();
    });
  });

  afterEach(() => {
    // restore the spy created with spyOn
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return error for manual diversity', () => {
    expect(component.getDiversityError('Manual Diversity', manualDiversityNumberOptions)).toBeDefined();
  });

  describe('should update manual diversity value with lock', () => {
    let diversity = {
      diversityMode: DiversityMode.Manual,
      lockManualDiversity: true,
      lockDefinedLoads: false,
      diversityBreakdownByPhase: {
        threeOrSinglePhase: {
          manualDiversity: 1,
        },
        singlePhaseB: {
          manualDiversity: 1,
        },
        singlePhaseC: {
          manualDiversity: 1,
        },
      },
    };

    beforeEach(() => {
      component.diversity = diversity;
    });

    it('should update manual diversity L1 L2 and L3', () => {
      jest.spyOn(dbFacadeStub, 'updateManualDiversityL1');
      jest.spyOn(dbFacadeStub, 'updateManualDiversityL2');
      jest.spyOn(dbFacadeStub, 'updateManualDiversityL3');

      component.onManualDiversityL1EditComplete(1, diversityOptions);
      expect(dbFacadeStub.updateManualDiversityL1).toHaveBeenCalled();
      expect(dbFacadeStub.updateManualDiversityL2).toHaveBeenCalled();
      expect(dbFacadeStub.updateManualDiversityL3).toHaveBeenCalled();
    });
  });

  describe('should update manual diversity value without lock', () => {
    let diversity = {
      diversityMode: DiversityMode.Manual,
      lockManualDiversity: false,
      lockDefinedLoads: false,
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: 1,
        },
        singlePhaseB: {
          manualDiversity: 1,
        },
        singlePhaseC: {
          manualDiversity: 1,
        },
      },
    };

    beforeEach(() => {
      component.diversity = diversity;
    });

    it('should update manual diversity L1', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateManualDiversityL1');
      component.onManualDiversityL1EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update manual diversity L2', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateManualDiversityL2');
      component.onManualDiversityL2EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update manual diversity L3', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateManualDiversityL3');
      component.onManualDiversityL3EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('should update defined loads value with lock', () => {
    it('should update load current L1 L2 and L3', () => {
      jest.spyOn(dbFacadeStub, 'updateLoadCurrentL1');
      jest.spyOn(dbFacadeStub, 'updateLoadCurrentL2');
      jest.spyOn(dbFacadeStub, 'updateLoadCurrentL3');

      component.onLoadCurrentL1EditComplete(1, diversityOptions);
      expect(dbFacadeStub.updateLoadCurrentL1).toHaveBeenCalled();
      expect(dbFacadeStub.updateLoadCurrentL2).toHaveBeenCalled();
      expect(dbFacadeStub.updateLoadCurrentL3).toHaveBeenCalled();
    });

    it('should update power factor L1 L2 and L3', () => {
      jest.spyOn(dbFacadeStub, 'updatePowerFactorL1');
      jest.spyOn(dbFacadeStub, 'updatePowerFactorL2');
      jest.spyOn(dbFacadeStub, 'updatePowerFactorL3');

      component.onPowerFactorL1EditComplete(1, diversityOptions);
      expect(dbFacadeStub.updatePowerFactorL1).toHaveBeenCalled();
      expect(dbFacadeStub.updatePowerFactorL2).toHaveBeenCalled();
      expect(dbFacadeStub.updatePowerFactorL3).toHaveBeenCalled();
    });

    it('should update third harmonic L1 L2 and L3', () => {
      jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
      jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
      jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL3');

      component.onThirdHarmonicL1EditComplete(1, diversityOptions);
      expect(dbFacadeStub.updateThirdHarmonicL1).toHaveBeenCalled();
      expect(dbFacadeStub.updateThirdHarmonicL2).toHaveBeenCalled();
      expect(dbFacadeStub.updateThirdHarmonicL3).toHaveBeenCalled();
    });
  });

  describe('should update defined loads value without lock', () => {
    let diversity = {
      diversityMode: DiversityMode.DefineLoad,
      lockManualDiversity: false,
      lockDefinedLoads: false,
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: 1,
          loadCurrent: 10,
          powerFactor: 0.1,
          thirdHarmonic: 75,
        },
        singlePhaseB: {
          manualDiversity: 1,
          loadCurrent: 4,
          powerFactor: 0.4,
          thirdHarmonic: 15,
        },
        singlePhaseC: {
          manualDiversity: 1,
          loadCurrent: 89,
          powerFactor: 0.2,
          thirdHarmonic: 25,
        },
      },
    };

    beforeEach(() => {
      component.diversity = diversity;
    });

    it('should update load current L1', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateLoadCurrentL1');
      component.onLoadCurrentL1EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update load current L2', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateLoadCurrentL2');
      component.onLoadCurrentL2EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update load current L3', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateLoadCurrentL3');
      component.onLoadCurrentL3EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update power factor L1', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updatePowerFactorL1');
      component.onPowerFactorL1EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update power factor L2', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updatePowerFactorL2');
      component.onPowerFactorL2EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update power factor L3', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updatePowerFactorL3');
      component.onPowerFactorL3EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update third harmonic L1', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
      component.onThirdHarmonicL1EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update third harmonic L2', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
      component.onThirdHarmonicL2EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update third harmonic L3', () => {
      let spy = jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL3');
      component.onThirdHarmonicL3EditComplete(1, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should update diversity mode', () => {
    var spy = jest.spyOn(dbFacadeStub, 'updateDiversityMode');
    component.updateDiversityMode(DiversityMode.DefineLoad);
    expect(spy).toHaveBeenCalled();
  });

  it('should check the valid number and return true', () => {
    let manualDiversity = 1;
    expect(component.isValid(manualDiversity, manualDiversityNumberOptions)).toBe(true);
  });

  it('should check the invalid number and return false', () => {
    let manualDiversity = 4;
    expect(component.isValid(manualDiversity, manualDiversityNumberOptions)).toBe(false);
  });

  it('should L1  available for manual diversity and return true', () => {
    expect(
      component.showL1L2L3(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA)
    ).toBe(true);

    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);
  });

  it('should L1 available for defined loads and return true', () => {
    expect(
      component.showL1L2L3(
        DiversityMode.DefineLoad,
        diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA
      )
    ).toBe(true);

    expect(component.showDiversityLabel(DiversityMode.DefineLoad, diversityOptions.diversityBreakdownByPhase)).toBe(
      true
    );
  });

  it('should L1 not available for manual diversity and return false', () => {
    let manualDiversityNumberOptions = {
      available: false,
      notAvailableReason: '',
      minValue: 0,
      maxValue: 2,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };

    let diversityOptions = {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: manualDiversityNumberOptions,
        },
      },
    };
    expect(
      component.showL1L2L3(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA)
    ).toBe(false);

    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(false);
  });

  it('should L1 not available for defined loads and return false', () => {
    let loadNumberOptions = {
      available: false,
      notAvailableReason: '',
      minValue: 1,
      maxValue: 10000,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 1,
      additionalInfo: '',
    };
    let powerFactorNumberOptions = {
      available: false,
      notAvailableReason: '',
      minValue: 0,
      maxValue: 1,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };
    let thirdHarmoniocNumberOptions = {
      available: false,
      notAvailableReason: '',
      minValue: 0,
      maxValue: 100,
      minValueInclusive: true,
      maxValueInclusive: true,
      decimalPlaces: 2,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: '',
    };

    let diversityOptions = {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          loadCurrent: loadNumberOptions,
          powerFactor: powerFactorNumberOptions,
          thirdHarmonic: thirdHarmoniocNumberOptions,
        },
      },
    };
    expect(
      component.showL1L2L3(
        DiversityMode.DefineLoad,
        diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA
      )
    ).toBe(false);

    expect(component.showDiversityLabel(DiversityMode.DefineLoad, diversityOptions.diversityBreakdownByPhase)).toBe(
      false
    );
  });

  it('showDiversityLabel: undefined arguments', () => {
    expect(component.showDiversityLabel(DiversityMode.Manual, undefined)).toBe(false);

    let diversityOptions = {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: undefined,
        singlePhaseB: undefined,
        singlePhaseC: undefined,
      },
    };
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(false);
  });

  it('showDiversityLabel: defined arguments', () => {
    let diversityOptions = {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: {
            available: false,
            notAvailableReason: '',
            minValue: 0,
            maxValue: 2,
            minValueInclusive: true,
            maxValueInclusive: true,
            decimalPlaces: 2,
            selectAlternativeStep: 1,
            preferredAlternativeValue: 0,
            additionalInfo: '',
          },
        },
        singlePhaseB: {
          manualDiversity: {
            available: false,
            notAvailableReason: '',
            minValue: 0,
            maxValue: 2,
            minValueInclusive: true,
            maxValueInclusive: true,
            decimalPlaces: 2,
            selectAlternativeStep: 1,
            preferredAlternativeValue: 0,
            additionalInfo: '',
          },
        },
        singlePhaseC: {
          manualDiversity: {
            available: false,
            notAvailableReason: '',
            minValue: 0,
            maxValue: 2,
            minValueInclusive: true,
            maxValueInclusive: true,
            decimalPlaces: 2,
            selectAlternativeStep: 1,
            preferredAlternativeValue: 0,
            additionalInfo: '',
          },
        },
      },
    };

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = false;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(false);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = true;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = false;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = true;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = false;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = false;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = true;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = false;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);

    diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseB.manualDiversity.available = true;
    diversityOptions.diversityBreakdownByPhase.singlePhaseC.manualDiversity.available = true;
    expect(component.showDiversityLabel(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase)).toBe(true);
  });

  it('should call update manual diversity L1', () => {
    let diversityValue = 1;
    var spy = jest.spyOn(dbFacadeStub, 'updateManualDiversityL1');
    component.setManualDiversityForL1L2L3(diversityValue);
    expect(spy).toHaveBeenCalled();
  });

  it('should call update manual diversity L2', () => {
    let diversityValue = 1;
    var spy = jest.spyOn(dbFacadeStub, 'updateManualDiversityL2');
    component.setManualDiversityForL1L2L3(diversityValue);
    expect(spy).toHaveBeenCalled();
  });

  it('should call update manual diversity L3', () => {
    let diversityValue = 1;
    var spy = jest.spyOn(dbFacadeStub, 'updateManualDiversityL3');
    component.setManualDiversityForL1L2L3(diversityValue);
    expect(spy).toHaveBeenCalled();
  });

  it('should disable L2 and L3 for manual diversity and return true', () => {
    let diversity = { diversityMode: DiversityMode.Manual, lockManualDiversity: true };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBe(true);
  });

  it('should enable L2 and L3 for manual diversity and return false', () => {
    let diversity = { diversityMode: DiversityMode.Manual, lockManualDiversity: false };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBe(false);
  });

  it('should disable L2 and L3 for defined load and return true', () => {
    let diversity = { diversityMode: DiversityMode.DefineLoad, lockDefinedLoads: true };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBe(true);
  });

  it('should enable L2 and L3 for defined load and return false', () => {
    let diversity = { diversityMode: DiversityMode.DefineLoad, lockDefinedLoads: false };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBe(false);
  });

  it('should lock manual diversity', () => {
    let diversity = {
      diversityMode: DiversityMode.Manual,
      lockManualDiversity: true,
      lockDefinedLoads: false,
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: 1,
        },
        singlePhaseB: {
          manualDiversity: 1,
        },
        singlePhaseC: {
          manualDiversity: 1,
        },
      },
    };

    jest.spyOn(dbFacadeStub, 'updateLockManualDiversity');
    jest.spyOn(dbFacadeStub, 'updateManualDiversityL1');
    jest.spyOn(dbFacadeStub, 'updateManualDiversityL2');
    jest.spyOn(dbFacadeStub, 'updateManualDiversityL3');

    component.onlockDiversity(true, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockManualDiversity).toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL1).toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL2).toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL3).toHaveBeenCalled();
  });

  it('should not lock manual diversity', () => {
    let diversity = {
      diversityMode: DiversityMode.Manual,
      lockManualDiversity: true,
      lockDefinedLoads: false,
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: 1,
        },
        singlePhaseB: {
          manualDiversity: 1,
        },
        singlePhaseC: {
          manualDiversity: 1,
        },
      },
    };

    jest.spyOn(dbFacadeStub, 'updateLockManualDiversity');
    jest.spyOn(dbFacadeStub, 'updateManualDiversityL1');
    jest.spyOn(dbFacadeStub, 'updateManualDiversityL2');
    jest.spyOn(dbFacadeStub, 'updateManualDiversityL3');

    component.onlockDiversity(false, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockManualDiversity).toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL1).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL2).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL3).not.toHaveBeenCalled();
  });

  it('should lock defined loads', () => {
    jest.spyOn(dbFacadeStub, 'updateLockDefinedLoad');
    jest.spyOn(dbFacadeStub, 'updateLoadCurrentL1');
    jest.spyOn(dbFacadeStub, 'updateLoadCurrentL2');
    jest.spyOn(dbFacadeStub, 'updateLoadCurrentL3');

    jest.spyOn(dbFacadeStub, 'updatePowerFactorL1');
    jest.spyOn(dbFacadeStub, 'updatePowerFactorL2');
    jest.spyOn(dbFacadeStub, 'updatePowerFactorL3');

    jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
    jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
    jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL3');

    component.onlockDiversity(true, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockDefinedLoad).toHaveBeenCalled();
    expect(dbFacadeStub.updateLoadCurrentL1).toHaveBeenCalled();
    expect(dbFacadeStub.updateLoadCurrentL2).toHaveBeenCalled();
    expect(dbFacadeStub.updateLoadCurrentL3).toHaveBeenCalled();

    expect(dbFacadeStub.updatePowerFactorL1).toHaveBeenCalled();
    expect(dbFacadeStub.updatePowerFactorL2).toHaveBeenCalled();
    expect(dbFacadeStub.updatePowerFactorL3).toHaveBeenCalled();

    expect(dbFacadeStub.updateThirdHarmonicL1).toHaveBeenCalled();
    expect(dbFacadeStub.updateThirdHarmonicL2).toHaveBeenCalled();
    expect(dbFacadeStub.updateThirdHarmonicL3).toHaveBeenCalled();
  });

  it('should not lock defined loads', () => {
    jest.spyOn(dbFacadeStub, 'updateLockDefinedLoad');
    jest.spyOn(dbFacadeStub, 'updateLoadCurrentL1');
    jest.spyOn(dbFacadeStub, 'updateLoadCurrentL2');
    jest.spyOn(dbFacadeStub, 'updateLoadCurrentL3');

    jest.spyOn(dbFacadeStub, 'updatePowerFactorL1');
    jest.spyOn(dbFacadeStub, 'updatePowerFactorL2');
    jest.spyOn(dbFacadeStub, 'updatePowerFactorL3');

    jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
    jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
    jest.spyOn(dbFacadeStub, 'updateThirdHarmonicL3');

    component.onlockDiversity(false, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockDefinedLoad).toHaveBeenCalled();
    expect(dbFacadeStub.updateLoadCurrentL1).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateLoadCurrentL2).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateLoadCurrentL3).not.toHaveBeenCalled();

    expect(dbFacadeStub.updatePowerFactorL1).not.toHaveBeenCalled();
    expect(dbFacadeStub.updatePowerFactorL2).not.toHaveBeenCalled();
    expect(dbFacadeStub.updatePowerFactorL3).not.toHaveBeenCalled();

    expect(dbFacadeStub.updateThirdHarmonicL1).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateThirdHarmonicL2).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateThirdHarmonicL3).not.toHaveBeenCalled();
  });

  it('should be manual diversity', () => {
    let diversity = { diversityMode: DiversityMode.Manual };
    expect(component.isManualDiversity(diversity)).toBe(true);
  });

  it('should not be manual diversity', () => {
    expect(component.isManualDiversity(diversity)).toBe(false);
  });
});
