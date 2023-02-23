import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssembliesComponent } from './assemblies.component';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      applicationSettings$: EMPTY,
    });

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      declarations: [AssembliesComponent],
      providers: [
        {
          provide: StateService,
          useValue: stateService,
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
      } as any);

      initComponent();

      const result = component.shouldShowTab(DiscriminatorIndustry.Electrical);
      expect(result).toBeTrue();
    });

    it('should return false for Electrical when applicationSettings$.selectedIndustries does not contai it', () => {
      stateService.applicationSettings$ = of({
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as any);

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
});
