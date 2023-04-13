import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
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

      expect(component.activeAssembliesIndustryTab).toEqual('Electrical');
    });

    it('should set activeAssembliesIndustryTab to the first preferred industry if no selectedRootFolderId had been previously set', () => {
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

  describe('Toolbar industry items', () => {
    it('should set the first preferred industry as active toolbar item', () => {
      initComponent();
      const preferredIndustry = DiscriminatorIndustry.Electrical;
      fixture.componentInstance.industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
      fixture.componentInstance.activeAssembliesIndustryTab = preferredIndustry;
      fixture.detectChanges();

      const activeToolbarItems = fixture.debugElement.queryAll(By.css('.active'));
      expect(activeToolbarItems.length).toEqual(1);
      expect((activeToolbarItems[0].nativeElement as HTMLElement).id).toEqual('assembliesElectricalBtn');
    });
  });

  describe('discriminatorIndustries', () => {
    it('should return a list with DiscriminatorIndustry items ', () => {
      initComponent();

      expect(component.discriminatorIndustries).toEqual(DiscriminatorIndustry);
    });
  });

  describe('onToolbarItemClick', () => {
    it('should not do anything if the user clicks on the same industry tab that was previously selected ', () => {
      initComponent();
      const selectedIndustry = DiscriminatorIndustry.Electrical;
      component.activeAssembliesIndustryTab = selectedIndustry;

      component.onToolbarItemClick(selectedIndustry);

      expect(component.activeAssembliesIndustryTab).toEqual(selectedIndustry);
      expect(assembliesFacade.setRootFolderId).not.toHaveBeenCalled();
    });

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

      industries.forEach((industry) => {
        const imageSource = component.getImageSource(industry);

        expect(imageSource).toEqual(`/assets/shared/images/${industry.toLowerCase()}.svg`);
      });
    });
  });
});
