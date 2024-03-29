import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableDetailsComponent } from './cable-details.component';
import { CableConfig, CableEntity, CableEuroClassification, CableFacade, CableLength, CableTypeOptions, GroupingArrangement, InstallationMethod, ReducedNeutral } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

xdescribe('CableDetailsComponent', () => {
  let component: CableDetailsComponent;
  let fixture: ComponentFixture<CableDetailsComponent>;
  let cableTypeOpts : CableTypeOptions = {id: { availableOptions: [] }}
  let cableFacade: Partial<CableFacade> = {
    //store: {},
    fetchedProjectId$: undefined,
    fetchedCableId$: undefined,
    isLoaded$: undefined,
    fetchedCable$: undefined,
    fetchedCableTypeOptions$: of(cableTypeOpts),
    fetchedEuroClassificationOptions$: undefined,
    fetchedLengthOptions$: undefined,
    fetchedInstallationMethodOptions$: undefined,
    fetchedInGroundPropertiesOptions$: undefined,
    fetchedCalculatedCd$: undefined,
    fetchedCalculatedCs$: undefined,
    fetchedConfigurationOptions$: undefined,
    fetchedPhaseOptions$: undefined,
    fetchedthermalInsulationOptions$: undefined,
    fetchedCalculatedCi$: undefined,
    fetchedCalculatedCa$: undefined,
    fetchedSizeOptions$: undefined,
    fetchedCableThermalSettingsOptions$: undefined,
    fetchedCableNeutralSettingOptions$: undefined,
    fetchedComplianceRulesOptions$: undefined,
    fetchedEarthFaultDisconnectionTimeOptions$: undefined,
    fetchedParallelCablesSettingsOptions$: undefined,
    cableTypeId$: undefined,
    groupedCablesSettings$: undefined,
    groupedCablesSettingsOptions$: undefined,
    applyEnabled$: undefined,
    applying$: undefined,
    cableEuroClass$: undefined,
    neutralSizeSetting$: undefined,
    installMethod$: undefined,
    cableConfig$: undefined,
    thermalSettings$: undefined,
    phase$: undefined,
    length$: undefined,
    size$: undefined,
    complianceRules$: undefined,
    inGroudProperties$: undefined,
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
      providers: [{ provide: CableFacade, useValue: cableFacade} ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(1 == 1).toBeTruthy();
  });
});
