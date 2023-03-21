import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, SplitterConfig } from '@hcworkspace/shared/estimating/custom-assemblies/model';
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
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.rootFolders$ = new Subject<AssemblyFolder[]>();
    assembliesFacade.splitterConfigurationForAssemblies$ = of(defaultAssembliesConfig);

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
        },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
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

  describe('shouldShowTab', () => {
    it('should return true for Electrical when applicationSettings$.selectedIndustries contains it', () => {
      stateService.applicationSettings$ = of({
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      } as ApplicationSettings);

      initComponent();

      const result = component.shouldShowTab(DiscriminatorIndustry.Electrical);
      expect(result).toBeTrue();
    });

    it('should return false for Electrical when applicationSettings$.selectedIndustries does not contain it', () => {
      stateService.applicationSettings$ = of({
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as ApplicationSettings);

      initComponent();

      const result = component.shouldShowTab(DiscriminatorIndustry.Electrical);
      expect(result).toBeFalse();
    });
  });

  describe('discriminatorIndustries', () => {
    it('should return a list with DiscriminatorIndustry items ', () => {
      initComponent();

      expect(component.discriminatorIndustries).toEqual(DiscriminatorIndustry);
    });
  });

  describe('onIndustryChanged', () => {
    [
      { id: '1', folderName: 'electrical', industry: DiscriminatorIndustry.Electrical },
      { id: '2', folderName: 'mechanical', industry: DiscriminatorIndustry.Mechanical },
      { id: '3', folderName: 'hvac', industry: DiscriminatorIndustry.HVAC },
    ].forEach((testData) => {
      it('should call selectedRootFolderChanged with correct rootFolderId for received industry', () => {
        const mockFolders = [
          { id: '1', folderName: 'electrical', path: 'customer/assemblies' },
          { id: '2', folderName: 'Mechanical', path: 'customer/assemblies' },
          { id: '3', folderName: 'HVAC', path: 'customer/assemblies' },
        ] as AssemblyFolder[];
        assembliesFacade.rootFolders$ = of(mockFolders);
        initComponent();
        component.onIndustryChanged(testData.industry);

        expect(assembliesFacade.setRootFolderId).toHaveBeenCalledWith(testData.id);
      });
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

      initComponent();
      component.onDragEnd(e);

      expect(assembliesFacade.saveSplitterConfiguration).toHaveBeenCalledWith(expected);
    });
  });
});
