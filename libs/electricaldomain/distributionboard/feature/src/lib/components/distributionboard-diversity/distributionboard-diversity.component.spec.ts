import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DistributionBoardFacade, DiversityMode } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { DistributionboardDiversityComponent } from './distributionboard-diversity.component';

describe('DistributionboardDiversityComponent', () => {
  let component: DistributionboardDiversityComponent;
  let fixture: ComponentFixture<DistributionboardDiversityComponent>;
  const dbFacadeStub = MockService(DistributionBoardFacade);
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
    additionalInfo: ''
  }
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
    additionalInfo: ''
  }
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
    additionalInfo: ''
  }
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
    additionalInfo: ''
  }

  let diversityOptions = {
    diversityBreakdownByPhase: {
      threePhaseOrSinglePhaseA: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions
      },
      singlePhaseB: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions
      },
      singlePhaseC: {
        manualDiversity: manualDiversityNumberOptions,
        loadCurrent: loadNumberOptions,
        powerFactor: powerFactorNumberOptions,
        thirdHarmonic: thirdHarmoniocNumberOptions
      }

    }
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
        thirdHarmonic: 75
      },
      singlePhaseB: {
        manualDiversity: 1,
        loadCurrent: 4,
        powerFactor: 0.4,
        thirdHarmonic: 15
      },
      singlePhaseC: {
        manualDiversity: 1,
        loadCurrent: 89,
        powerFactor: 0.2,
        thirdHarmonic: 25
      }

    }
  };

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
          }
        })
      ],
      providers: [{ provide: DistributionBoardFacade, useFactory: () => dbFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(DistributionboardDiversityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return error for manual diversity', () => {
    expect(component.getDiversityError('Manual Diversity', manualDiversityNumberOptions)).toBeDefined();
  });

  describe('should update manual diversity value with lock', () => {
    const mockEvent = { target: { valueAsNumber: 1 } } as unknown as Event;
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
        }
      }
    };

    it('should update manual diversity L1 L2 and L3', () => {
      spyOn(dbFacadeStub, 'updateManualDiversityL1');
      spyOn(dbFacadeStub, 'updateManualDiversityL2');
      spyOn(dbFacadeStub, 'updateManualDiversityL3');

      component.onUpdateManualDiversityL1(mockEvent, diversity, diversityOptions);
      expect(dbFacadeStub.updateManualDiversityL1).toHaveBeenCalled();
      expect(dbFacadeStub.updateManualDiversityL2).toHaveBeenCalled();
      expect(dbFacadeStub.updateManualDiversityL3).toHaveBeenCalled();
    });
  });

  describe('should update manual diversity value without lock', () => {
    const mockEvent = { target: { valueAsNumber: 1 } } as unknown as Event;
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
        }
      }
    };

    it('should update manual diversity L1', () => {
      let spy = spyOn(dbFacadeStub, 'updateManualDiversityL1');
      component.onUpdateManualDiversityL1(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update manual diversity L2', () => {
      let spy = spyOn(dbFacadeStub, 'updateManualDiversityL2');
      component.onUpdateManualDiversityL2(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update manual diversity L3', () => {
      let spy = spyOn(dbFacadeStub, 'updateManualDiversityL3');
      component.onUpdateManualDiversityL3(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

  });

  describe('should update defined loads value with lock', () => {
    const mockEvent = { target: { valueAsNumber: 1 } } as unknown as Event;

    it('should update load current L1 L2 and L3', () => {
      spyOn(dbFacadeStub, 'updateLoadCurrentL1');
      spyOn(dbFacadeStub, 'updateLoadCurrentL2');
      spyOn(dbFacadeStub, 'updateLoadCurrentL3');

      component.onUpdateLoadCurrentL1(mockEvent, diversity, diversityOptions);
      expect(dbFacadeStub.updateLoadCurrentL1).toHaveBeenCalled();
      expect(dbFacadeStub.updateLoadCurrentL2).toHaveBeenCalled();
      expect(dbFacadeStub.updateLoadCurrentL3).toHaveBeenCalled();
    });

    it('should update power factor L1 L2 and L3', () => {
      spyOn(dbFacadeStub, 'updatePowerFactorL1');
      spyOn(dbFacadeStub, 'updatePowerFactorL2');
      spyOn(dbFacadeStub, 'updatePowerFactorL3');

      component.onUpdatepowerFactorL1(mockEvent, diversity, diversityOptions);
      expect(dbFacadeStub.updatePowerFactorL1).toHaveBeenCalled();
      expect(dbFacadeStub.updatePowerFactorL2).toHaveBeenCalled();
      expect(dbFacadeStub.updatePowerFactorL3).toHaveBeenCalled();
    });

    it('should update third harmonic L1 L2 and L3', () => {
      spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
      spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
      spyOn(dbFacadeStub, 'updateThirdHarmonicL3');

      component.onUpdateThirdHarmonicL1(mockEvent, diversity, diversityOptions);
      expect(dbFacadeStub.updateThirdHarmonicL1).toHaveBeenCalled();
      expect(dbFacadeStub.updateThirdHarmonicL2).toHaveBeenCalled();
      expect(dbFacadeStub.updateThirdHarmonicL3).toHaveBeenCalled();
    });
  });

  describe('should update defined loads value without lock', () => {
    const mockEvent = { target: { valueAsNumber: 1 } } as unknown as Event;
    let diversity = {
      diversityMode: DiversityMode.DefineLoad,
      lockManualDiversity: false,
      lockDefinedLoads: false,
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: 1,
          loadCurrent: 10,
          powerFactor: 0.1,
          thirdHarmonic: 75
        },
        singlePhaseB: {
          manualDiversity: 1,
          loadCurrent: 4,
          powerFactor: 0.4,
          thirdHarmonic: 15
        },
        singlePhaseC: {
          manualDiversity: 1,
          loadCurrent: 89,
          powerFactor: 0.2,
          thirdHarmonic: 25
        }

      }
    };

    it('should update load current L1', () => {
      let spy = spyOn(dbFacadeStub, 'updateLoadCurrentL1');
      component.onUpdateLoadCurrentL1(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update load current L2', () => {
      let spy = spyOn(dbFacadeStub, 'updateLoadCurrentL2');
      component.onUpdateLoadCurrentL2(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update load current L3', () => {
      let spy = spyOn(dbFacadeStub, 'updateLoadCurrentL3');
      component.onUpdateLoadCurrentL3(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update power factor L1', () => {
      let spy = spyOn(dbFacadeStub, 'updatePowerFactorL1');
      component.onUpdatepowerFactorL1(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update power factor L2', () => {
      let spy = spyOn(dbFacadeStub, 'updatePowerFactorL2');
      component.onUpdatepowerFactorL2(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update power factor L3', () => {
      let spy = spyOn(dbFacadeStub, 'updatePowerFactorL3');
      component.onUpdatepowerFactorL3(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update third harmonic L1', () => {
      let spy = spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
      component.onUpdateThirdHarmonicL1(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update third harmonic L2', () => {
      let spy = spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
      component.onUpdateThirdHarmonicL2(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });

    it('should update third harmonic L3', () => {
      let spy = spyOn(dbFacadeStub, 'updateThirdHarmonicL3');
      component.onUpdateThirdHarmonicL3(mockEvent, diversity, diversityOptions);
      expect(spy).toHaveBeenCalled();
    });
  });

  it('should update diversity mode', () => {
    var spy = spyOn(dbFacadeStub, 'updateDiversityMode');
    component.updateDiversityMode(DiversityMode.DefineLoad);
    expect(spy).toHaveBeenCalled();
  });

  it('should check the valid number and return true', () => {
    let manualDiversity = 1;
    expect(component.checkIfValid(manualDiversity, manualDiversityNumberOptions)).toBeTrue();
  });

  it('should check the invalid number and return false', () => {
    let manualDiversity = 4;
    expect(component.checkIfValid(manualDiversity, manualDiversityNumberOptions)).toBeFalse();
  });

  it('should L1  available for manual diversity and return true', () => {
    expect(component.showL1L2L3(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA)).toBeTrue();
  });

  it('should L1 available for defined loads and return true', () => {
    expect(component.showL1L2L3(DiversityMode.DefineLoad, diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA)).toBeTrue();
  });

  it('should L1 not available for manual diversity and return true', () => {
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
      additionalInfo: ''
    }

    let diversityOptions = {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          manualDiversity: manualDiversityNumberOptions,
        }
      }
    };
    expect(component.showL1L2L3(DiversityMode.Manual, diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA)).toBeFalse();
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
      additionalInfo: ''
    }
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
      additionalInfo: ''
    }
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
      additionalInfo: ''
    }

    let diversityOptions = {
      diversityBreakdownByPhase: {
        threePhaseOrSinglePhaseA: {
          loadCurrent: loadNumberOptions,
          powerFactor: powerFactorNumberOptions,
          thirdHarmonic: thirdHarmoniocNumberOptions
        }
      }
    };
    expect(component.showL1L2L3(DiversityMode.DefineLoad, diversityOptions.diversityBreakdownByPhase.threePhaseOrSinglePhaseA)).toBeFalse();
  });

  it('should call update manual diversity L1', () => {
    let diversityValue = 1;
    var spy = spyOn(dbFacadeStub, 'updateManualDiversityL1');
    component.setManualDiversity(diversityValue);
    expect(spy).toHaveBeenCalled();
  });

  it('should call update manual diversity L2', () => {
    let diversityValue = 1;
    var spy = spyOn(dbFacadeStub, 'updateManualDiversityL2');
    component.setManualDiversity(diversityValue);
    expect(spy).toHaveBeenCalled();
  });

  it('should call update manual diversity L3', () => {
    let diversityValue = 1;
    var spy = spyOn(dbFacadeStub, 'updateManualDiversityL3');
    component.setManualDiversity(diversityValue);
    expect(spy).toHaveBeenCalled();
  });

  it('should return value with given decimal places', () => {
    let diversityValue = 1.54678;
    let decimalPlaces = 2;
    expect(component.uiDiversity(diversityValue, decimalPlaces)).toBe(1.55);
  });

  it('should disable L2 and L3 for manual diversity and return true', () => {
    let diversity = { diversityMode: DiversityMode.Manual, lockManualDiversity: true };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBeTrue();
  });

  it('should enable L2 and L3 for manual diversity and return false', () => {
    let diversity = { diversityMode: DiversityMode.Manual, lockManualDiversity: false };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBeFalse();
  });

  it('should disable L2 and L3 for defined load and return true', () => {
    let diversity = { diversityMode: DiversityMode.DefineLoad, lockDefinedLoads: true };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBeTrue();
  });

  it('should enable L2 and L3 for defined load and return false', () => {
    let diversity = { diversityMode: DiversityMode.DefineLoad, lockDefinedLoads: false };
    expect(component.disableL2andL3(diversity, diversityOptions)).toBeFalse();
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
        }
      }
    };

    spyOn(dbFacadeStub, 'updateLockManualDiversity');
    spyOn(dbFacadeStub, 'updateApplyEnable');
    spyOn(dbFacadeStub, 'updateManualDiversityL1');
    spyOn(dbFacadeStub, 'updateManualDiversityL2');
    spyOn(dbFacadeStub, 'updateManualDiversityL3');

    component.onlockDiversity(true, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockManualDiversity).toHaveBeenCalled();
    expect(dbFacadeStub.updateApplyEnable).toHaveBeenCalled();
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
        }
      }
    };

    spyOn(dbFacadeStub, 'updateLockManualDiversity');
    spyOn(dbFacadeStub, 'updateApplyEnable');
    spyOn(dbFacadeStub, 'updateManualDiversityL1');
    spyOn(dbFacadeStub, 'updateManualDiversityL2');
    spyOn(dbFacadeStub, 'updateManualDiversityL3');

    component.onlockDiversity(false, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockManualDiversity).toHaveBeenCalled();
    expect(dbFacadeStub.updateApplyEnable).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL1).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL2).not.toHaveBeenCalled();
    expect(dbFacadeStub.updateManualDiversityL3).not.toHaveBeenCalled();
  });

  it('should lock defined loads', () => {
    spyOn(dbFacadeStub, 'updateLockDefinedLoad');
    spyOn(dbFacadeStub, 'updateApplyEnable');
    spyOn(dbFacadeStub, 'updateLoadCurrentL1');
    spyOn(dbFacadeStub, 'updateLoadCurrentL2');
    spyOn(dbFacadeStub, 'updateLoadCurrentL3');

    spyOn(dbFacadeStub, 'updatePowerFactorL1');
    spyOn(dbFacadeStub, 'updatePowerFactorL2');
    spyOn(dbFacadeStub, 'updatePowerFactorL3');

    spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
    spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
    spyOn(dbFacadeStub, 'updateThirdHarmonicL3');

    component.onlockDiversity(true, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockDefinedLoad).toHaveBeenCalled();
    expect(dbFacadeStub.updateApplyEnable).toHaveBeenCalled();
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
    spyOn(dbFacadeStub, 'updateLockDefinedLoad');
    spyOn(dbFacadeStub, 'updateApplyEnable');
    spyOn(dbFacadeStub, 'updateLoadCurrentL1');
    spyOn(dbFacadeStub, 'updateLoadCurrentL2');
    spyOn(dbFacadeStub, 'updateLoadCurrentL3');

    spyOn(dbFacadeStub, 'updatePowerFactorL1');
    spyOn(dbFacadeStub, 'updatePowerFactorL2');
    spyOn(dbFacadeStub, 'updatePowerFactorL3');

    spyOn(dbFacadeStub, 'updateThirdHarmonicL1');
    spyOn(dbFacadeStub, 'updateThirdHarmonicL2');
    spyOn(dbFacadeStub, 'updateThirdHarmonicL3');

    component.onlockDiversity(false, diversity, diversityOptions);
    expect(dbFacadeStub.updateLockDefinedLoad).toHaveBeenCalled();
    expect(dbFacadeStub.updateApplyEnable).not.toHaveBeenCalled();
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
    expect(component.isManualDiversity(diversity)).toBeTrue();
  });

  it('should not be manual diversity', () => {
    expect(component.isManualDiversity(diversity)).toBeFalse();
  });
});
