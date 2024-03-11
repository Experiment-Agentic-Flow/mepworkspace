import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { ListCategories, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssembliesComponent } from './assemblies.component';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let stateService: StateService;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
    });

    const defaultAssembliesConfig: SplitterConfig = {
      name: 'Assemblies',
      columns: [
        {
          size: 25,
          minSize: 25,
          rows: [],
        },
        {
          size: 75,
          minSize: 25,
          rows: [],
        },
      ],
    };
  
    assembliesFacade = MockService(AssembliesFacade);
    assembliesFacade.splitterConfigurationForAssemblies$ = of(defaultAssembliesConfig);
    assembliesFacade.setSelectedCategories = jest.fn();

    const regionsIndustriesHelperMock = {
      getOrderedSelectedSupportedIndustries() {
        return [];
      },
    };

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        { provide: RegionsIndustriesHelper, useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock) },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssembliesComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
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

  it('should set selectedIndustry based on availableIndustries', () => {
    stateService.applicationSettings$ = of({} as ApplicationSettings);

    const availableIndustries = [
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ] as DiscriminatorIndustry[];
    
    const regionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
    jest.spyOn(regionsIndustriesHelper, 'getOrderedSelectedSupportedIndustries').mockReturnValue(availableIndustries);

    initComponent();

    expect(component.availableIndustries).toEqual(availableIndustries);
    expect(component.selectedIndustry).toEqual(DiscriminatorIndustry.Electrical);
  });

  describe('onIndustryTabClicked', () => { 
    it('should call assembliesFacade setSelectedCategories', () => { 
      initComponent();

      component.selectedIndustry = DiscriminatorIndustry.Electrical;
      component.selectedRegion = 'NA';

      const categories : ListCategories = {
        rootIdentifier: 'Assemblies',
        region: 'NA',
      };

      component.onIndustryTabClicked(DiscriminatorIndustry.Mechanical);

      expect(assembliesFacade.setSelectedCategories).toHaveBeenCalledWith(categories);
      expect(component.selectedIndustry).toBe(DiscriminatorIndustry.Mechanical);
    });
  });

  describe('onDragEnd', () => {
    it('should call save splitter configuration from assemblies facade', () => {
      const e = {
        gutterNum: 1,
        sizes: [66, 33],
      };
      const expected: SplitterConfig = {
        name: 'Assemblies',
        columns: [
          {
            size: 66,
            minSize: 25,
            rows: [],
          },
          {
            size: 33,
            minSize: 25,
            rows: [],
          },
        ],
      };
      jest.spyOn(assembliesFacade, 'saveSplitterConfiguration');

      initComponent();
      component.onDragEnd(e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });
});
