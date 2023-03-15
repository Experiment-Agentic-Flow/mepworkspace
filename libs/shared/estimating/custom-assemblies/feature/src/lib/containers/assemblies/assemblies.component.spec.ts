import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ApplicationSettings,
  Discriminator,
  DiscriminatorIndustry,
} from '@hcworkspace/shared/application-settings/model';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyFolder,
  RegionIndustries,
  RegionsIndustriesConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssembliesFeatureConfig } from '../../config/assemblies-feature.config';
import { AssembliesComponent } from './assemblies.component';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
    });

    const config: AssembliesFeatureConfig = {
      regionsIndustriesConfig: <RegionsIndustriesConfig>{
        regionsIndustries: [],
      },
    };

    const assembliesHelperMock = {
      getOrderedRegionIndustries() {
        return [];
      },
    };

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        { provide: AssembliesFeatureConfig, useValue: () => config },
        { provide: AssembliesHelper, useFactory: () => MockService(AssembliesHelper, assembliesHelperMock) },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssembliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('should have assembliesDragAndDropGroup set', () => {
    initComponent();

    expect(component.assembliesDragAndDropGroup).toEqual('AssembliesDragAndDropGroup');
  });

  it('should set selectedIndustries', () => {
    const expectedIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    const assembliesHelper = TestBed.inject(AssembliesHelper);
    const spyAssembliesHelper = spyOn(assembliesHelper, 'getOrderedRegionIndustries').and.returnValue(
      expectedIndustries
    );
    const assembliesFeatureConfig = TestBed.inject(AssembliesFeatureConfig);
    assembliesFeatureConfig.regionsIndustriesConfig = {
      regionsIndustries: [] as RegionIndustries[],
    };
    stateService.applicationSettings$ = of({} as ApplicationSettings);

    initComponent();

    expect(component.selectedIndustries).toEqual(expectedIndustries);
    expect(spyAssembliesHelper).toHaveBeenCalled();
  });
});
