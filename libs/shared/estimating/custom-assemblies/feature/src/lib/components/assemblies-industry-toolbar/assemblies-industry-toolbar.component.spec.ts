import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AssembliesIndustryToolbarComponent } from './assemblies-industry-toolbar.component';

describe('AssembliesIndustryToolbarComponent', () => {
  let component: AssembliesIndustryToolbarComponent;
  let fixture: ComponentFixture<AssembliesIndustryToolbarComponent>;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.rootFolders$ = of([]);
    assembliesFacade.selectedRootFolderId$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssembliesIndustryToolbarComponent],
      providers: [
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(AssembliesIndustryToolbarComponent);
    component = fixture.componentInstance;
    component.industries = [];
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set activeAssembliesIndustryTab to the selected root folder if selectedRootFolderId had been previously set', () => {
      const rootFolders = [
        {
          id: '1',
          path: 'path/Electrical',
          parentId: null,
          folderName: 'Electrical',
          hasItems: true,
        },
        {
          id: '2',
          path: 'path/Mechanical',
          parentId: null,
          folderName: 'Mechanical',
          hasItems: true,
        },
      ];
      assembliesFacade.selectedRootFolderId$ = of('1');
      assembliesFacade.rootFolders$ = of(rootFolders);
      initComponent();

      component.ngOnInit();

      expect(component.activeAssembliesIndustryTab).toEqual('Electrical');
    });

    it('should set activeAssembliesIndustryTab to the first preffered industry if no selectedRootFolderId had been previously set', () => {
      const rootFolders = [
        {
          id: '2',
          path: 'path/Mechanical',
          parentId: null,
          folderName: 'Mechanical',
          hasItems: true,
        },
        {
          id: '1',
          path: 'path/Electrical',
          parentId: null,
          folderName: 'Electrical',
          hasItems: true,
        },
      ];
      assembliesFacade.rootFolders$ = of(rootFolders);
      assembliesFacade.selectedRootFolderId$ = of(null);
      initComponent();
      component.industries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ];

      component.ngOnInit();

      expect(component.activeAssembliesIndustryTab).toEqual('Electrical');
    });

    it('should call setRootFolderId with the new value of the activeAssembliesIndustryTab if no selectedRootFolderId had been previously set', () => {
      const rootFolders = [
        {
          id: '2',
          path: 'path/Mechanical',
          parentId: null,
          folderName: 'Mechanical',
          hasItems: true,
        },
        {
          id: '1',
          path: 'path/Electrical',
          parentId: null,
          folderName: 'Electrical',
          hasItems: true,
        },
      ];
      assembliesFacade.rootFolders$ = of(rootFolders);
      assembliesFacade.selectedRootFolderId$ = of(null);
      initComponent();
      component.industries = [
        DiscriminatorIndustry.Electrical,
        DiscriminatorIndustry.Mechanical,
        DiscriminatorIndustry.HVAC,
      ];

      component.ngOnInit();

      expect(assembliesFacade.setRootFolderId).toHaveBeenCalledWith('1');
    });
  });

  describe('Tab item visibility', () => {
    it('should show electrical tab when industries include Electrical industry', () => {
      initComponent();
      fixture.componentInstance.industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
      fixture.detectChanges();

      const assembliesIndustryTab = fixture.debugElement.query(By.css('#assembliesIndustry'));

      expect(assembliesIndustryTab).toBeDefined();
    });

    it('should not show electrical tab when industries do not include Electrical industry', () => {
      initComponent();
      fixture.componentInstance.industries = [DiscriminatorIndustry.Mechanical];
      fixture.detectChanges();

      const assembliesIndustryTab = fixture.debugElement.query(By.css('#assembliesIndustry'));

      expect(assembliesIndustryTab).toBeNull();
    });
  });

  describe('discriminatorIndustries', () => {
    it('should return a list with DiscriminatorIndustry items ', () => {
      initComponent();

      expect(component.discriminatorIndustries).toEqual(DiscriminatorIndustry);
    });
  });

  describe('onToolbarItemClick', () => {
    [
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Electrical },
      { initialValue: DiscriminatorIndustry.HVAC, newValue: DiscriminatorIndustry.Mechanical },
      { initialValue: DiscriminatorIndustry.Electrical, newValue: DiscriminatorIndustry.HVAC },
    ].forEach((testCase) => {
      it(`should set activeAssembliesIndustryTab to ${testCase.newValue}`, () => {
        const rootFolders = [
          {
            id: '1',
            path: 'path/Electrical',
            parentId: null,
            folderName: 'Electrical',
            hasItems: true,
          },
          {
            id: '2',
            path: 'path/Mechanical',
            parentId: null,
            folderName: 'Mechanical',
            hasItems: true,
          },
          {
            id: '3',
            path: 'path/HVAC',
            parentId: null,
            folderName: 'HVAC',
            hasItems: true,
          },
        ];
        const expectedIndustryFolderId = rootFolders.find(
          (folder) => folder.folderName.toLowerCase() === testCase.newValue.toLowerCase()
        ).id;
        assembliesFacade.selectedRootFolderId$ = of(expectedIndustryFolderId);
        assembliesFacade.rootFolders$ = of(rootFolders);
        initComponent();
        component.activeAssembliesIndustryTab = testCase.initialValue;

        component.onToolbarItemClick(testCase.newValue);

        expect(component.activeAssembliesIndustryTab).toEqual(testCase.newValue);
        expect(assembliesFacade.setRootFolderId).toHaveBeenCalledWith(expectedIndustryFolderId);
      });
    });
  });

  describe('getImageSource', () => {
    it('should return the corresponding image name for an assemblies industry', () => {
      initComponent();
      const industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];

      industries.forEach(industry => {
        const imageSource = component.getImageSource(industry);

        expect(imageSource).toEqual(`/assets/shared/images/${industry.toLowerCase()}.svg`);
      });
    });
  });
});
