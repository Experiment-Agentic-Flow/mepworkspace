import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableDetailsComponent } from './cable-details.component';
import { AllowanceType, CableConfig, CableEuroClassificationOptions, CableFacade, CableLength, CableLengthOptions, CableSize, CableSizeOptions, CableThermalInsulation, CableThermalInsulationOptions, CableThermalProperties, CableThermalPropertiesOptions, CableTypeOptions, ComplianceRuleOptions, ConduitTrunkingMaterial, ConduitTrunkingMaterialOptions, GroupingArrangement, InGroundProperties, InGroundPropertiesOptions, InstallationMethod, InstallationMethodOptions, NeutralSizeConductorOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SelectionOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';

describe('CableDetailsComponent', () => {
  let component: CableDetailsComponent;
  let fixture: ComponentFixture<CableDetailsComponent>;
  let cableTypeOpts : CableTypeOptions = {id: { availableOptions: [] }}
  let euroClassOpts : CableEuroClassificationOptions = {
    euroClass: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    smokeProduction: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    acidity: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    flamingDroplets: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    }
  }
  let neutralSizingOpts: NeutralSizeConductorOptions = {
    reducedNeutral: {
      availableOptions: [],
      available: true,
      notAvailableReason: ''
    },
    reducedNeutralSizeId: {
      availableOptions: [],
      available: true,
      notAvailableReason: ''
    },
    showReducedNeutralSizeSettings: false
  }
  let instMethodOpts : InstallationMethodOptions = {
    id: {
      availableOptions: []
    }
  }
  let instMethod: InstallationMethod = {
    id: 72
  }
  let cableConfig: CableConfig = CableConfig.FlatTouching;
  let cableConfigOpts: SelectionOptions<CableConfig> = {
    available: true,
    availableOptions: [{ available: true, displayValue: "Flat touching", notAvailableReason: "", value: CableConfig.FlatTouching }],
    notAvailableReason: ""
  }

  let thIns : CableThermalInsulation = {
    distance: 10,
    shouldOverrideCi: true,
    overrideCi: 0.56
  }

  let thInsOpts : CableThermalInsulationOptions = {
    distance: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    shouldOverrideCi: {
      available: false,
      notAvailableReason: ''
    },
    overrideCi: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    calculatedCi: 0
  }

  let thermalSettings : CableThermalProperties = {
    temperature: 15,
    overrideCa: 35,
    shouldOverrideCa: false
  };
  let tempOpts : CableThermalPropertiesOptions = {
    temperature: {
      minValue: 15,
      minValueInclusive: true,
      additionalInfo: '',
      available: true,
      decimalPlaces: 0,
      maxValue : 60,
      maxValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 15
    },
    calculatedCa : 1.5,
    overrideCa: {
      minValue: 0,
      minValueInclusive: true,
      additionalInfo: '',
      available: true,
      decimalPlaces: 0,
      maxValue : 15,
      maxValueInclusive: true,
      notAvailableReason: '',
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0
    },
    shouldOverrideCa: {
      available: true,
      notAvailableReason: '',
    },
    isInGround: false
  }

  let complianceRulesOptions: ComplianceRuleOptions = {
    concealedInCeilingsOrFloorsComplianceRule: { compliesTo5226201Or5226204: { available: false, notAvailableReason: "" } },
    concealedInWallsOrPartitionsComplianceRule: {
      compliesTo5226202Or5226203: { available: false, notAvailableReason: "" },
      compliesTo5226204: { available: false, notAvailableReason: "" }
    }
  }
  let length : CableLength = {
    length: 10,
    distance: 10,
    overrideDesignAllowance: 10,
    overrideDesignAllowanceType: AllowanceType.Meters,
    shouldOverrideDesignAllowance: false
  }

  let lenOpts : CableLengthOptions = {
    length: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    overrideDesignAllowance: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    overrideDesignAllowanceType: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    shouldOverrideDesignAllowance: {
      available: false,
      notAvailableReason: ''
    }
  }

  let size: CableSize = {
    id: 20,
    isAuto: false
  }

  let sizeOpts: CableSizeOptions = {
    id: {
      availableOptions: [{
        available: true,
        rating: 20,
        size: 200,
        value: 20
      }]
    },
    isAuto: {
      available: true,
      notAvailableReason: ''
    }
  }
  let inGroudProperties : InGroundProperties = {
    depthOfLay: 0.5,
    shouldOverrideCd: false,
    overrideCd: 0,
    soilThermalResistivity: 0,
    shouldOverrideCs: false,
    overrideCs: 0
  }
  let inGroundPropertiesOpts : InGroundPropertiesOptions = {
    depthOfLay: { additionalInfo: "", available: true, decimalPlaces: 4, maxValue: 2, maxValueInclusive:true, minValue: 0.1, minValueInclusive: true, notAvailableReason: "", selectAlternativeStep: 1, preferredAlternativeValue: 0.1 },
    shouldOverrideCd: { available: false,  notAvailableReason: '' },
    overrideCd: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    calculatedCd: 0,
    soilThermalResistivity: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    shouldOverrideCs: {
      available: false,
      notAvailableReason: ''
    },
    overrideCs: {
      minValue: 0,
      minValueInclusive: false,
      maxValue: 0,
      maxValueInclusive: false,
      available: false,
      notAvailableReason: '',
      decimalPlaces: 0,
      selectAlternativeStep: 1,
      preferredAlternativeValue: 0,
      additionalInfo: ''
    },
    soilThermalResistivitySelOptions: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    calculatedCs: 0,
    showSoilResistivityDropDown: false
  };
  let cndTrnkMatOpts : ConduitTrunkingMaterialOptions = {
    available: true,
    conduitTrunkingMaterial: {available: true, availableOptions: [], notAvailableReason: ''},
    isConduitInstMethod: true,
    notAvailableReason: ''
  };

  let cableFacade: Partial<CableFacade> = {
    //store: {},
    fetchedProjectId$: undefined,
    fetchedCableId$: undefined,
    isLoaded$: undefined,
    fetchedCable$: undefined,
    fetchedCableTypeOptions$: of(cableTypeOpts),
    fetchedEuroClassificationOptions$: of(euroClassOpts),
    fetchedLengthOptions$: of(lenOpts),
    fetchedInstallationMethodOptions$: of(instMethodOpts),
    fetchedInGroundPropertiesOptions$: of(inGroundPropertiesOpts),
    fetchedCalculatedCd$: undefined,
    fetchedCalculatedCs$: undefined,
    fetchedConfigurationOptions$: of(cableConfigOpts),
    fetchedthermalInsulationOptions$: of(thInsOpts),
    fetchedCalculatedCi$: undefined,
    fetchedCalculatedCa$: undefined,
    fetchedSizeOptions$: of(sizeOpts),
    fetchedCableThermalSettingsOptions$: of(tempOpts),
    fetchedCableNeutralSettingOptions$: of(neutralSizingOpts),
    fetchedComplianceRulesOptions$: of(complianceRulesOptions),
    fetchedEarthFaultDisconnectionTimeOptions$: undefined,
    fetchedParallelCablesSettingsOptions$: undefined,
    cableTypeId$: undefined,
    groupedCablesSettings$: undefined,
    groupedCablesSettingsOptions$: undefined,
    applyEnabled$: undefined,
    applying$: undefined,
    cableEuroClass$: undefined,
    neutralSizeSetting$: undefined,
    installMethod$: of(instMethod),
    cableConfig$: of(cableConfig),
    thermalSettings$: of(thermalSettings),
    length$: of(length),
    size$: of(size),
    complianceRules$: undefined,
    inGroudProperties$: of(inGroudProperties),
    thermalInsulation$: undefined,
    parallelCables$: undefined,
    groupedNoInGroup$: undefined,
    groupedNoInGroupOpts$: undefined,
    groupedIsLiableToSimLoad$: undefined,
    groupedIsLiableToSimLoadOpts$: undefined,
    groupingArrangement$: undefined,
    groupingArrangementOpts$: undefined,
    groupedNoOfSupports$: undefined,
    groupedNoOfSupportsOpts$: undefined,
    calculatedCg$: undefined,
    shouldOverrideCg$: undefined,
    shouldOverrideCgOpts$: undefined,
    overrideCg$: undefined,
    overrideCgOpts$: undefined,
    spacing$: undefined,
    spacingOpts$: undefined,
    conduitTrunkingMaterial$: of(ConduitTrunkingMaterial.Metal),
    conduitTrunkingMaterialOpts$: of(cndTrnkMatOpts)
  }
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableDetailsComponent, TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: ['en'],
          defaultLang: 'en',
        }
      })],
      providers: [{ provide: CableFacade, useValue: cableFacade} ],
      schemas:[NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(CableDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
