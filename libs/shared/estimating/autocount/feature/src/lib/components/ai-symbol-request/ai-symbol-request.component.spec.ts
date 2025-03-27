import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AutocountFacade, SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContext,
  AutocountContextType,
  PatternSearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoDirective, TranslocoTestingModule } from '@ngneat/transloco';
import { MockDirective, MockModule, MockService } from 'ng-mocks';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { AiSymbolRequestComponent } from './ai-symbol-request.component';

describe('AiSymbolRequestComponent', () => {
  let component: AiSymbolRequestComponent;
  let fixture: ComponentFixture<AiSymbolRequestComponent>;
  let autocountFacade: AutocountFacade;
  let autocountImageService: AutocountImageService;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;

  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade, {
      activeContext: signal({
        type: AutocountContextType.None,
      } as AutocountContext),
    });
    spyOnAllFunctions(autocountFacade);

    autocountImageService = MockService(AutocountImageService, {
      getCroppedImageDataURLs: jest.fn().mockResolvedValue(['image-data-url.png']),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing: signal<Drawing>({
        pngPath: 'test.png',
        rotation: 0,
      } as Drawing),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateIndustry: signal<DiscriminatorIndustry>(DiscriminatorIndustry.ICT),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockDirective(TranslocoDirective),
        MockModule(SharedAutocountDataAccessModule),
      ],
      providers: [
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: AutocountImageService, useValue: autocountImageService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    })
      .overrideComponent(AiSymbolRequestComponent, { set: { imports: [], schemas: [CUSTOM_ELEMENTS_SCHEMA] } })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AiSymbolRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('effect', () => {
    it('should not set the imgDataURL when the activeContext is not DefiningAISymbolRequest', () => {
      const component = createComponent();

      expect(component.imgDataURL).toBeUndefined();
      expect(autocountImageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
    });

    it('should set the imgDataURL when the activeContext is DefiningAISymbolRequest', async () => {
      const area: PatternSearchArea = {
        patternHeight: 100,
        patternWidth: 100,
        patternX: 0,
        patternY: 0,
      };
      autocountFacade.activeContext = signal({
        type: AutocountContextType.DefiningAISymbolRequest,
        area,
      } as AutocountContext);

      const component = createComponent();

      await fixture.whenStable();

      expect(component.imgDataURL).toEqual('image-data-url.png');
      expect(autocountImageService.getCroppedImageDataURLs).toHaveBeenCalledExactlyOnceWith([area], 'test.png', 0, 0);
    });
  });

  describe('categories', () => {
    [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.ICT].forEach((industry) => {
      it(`should return sorted categories by label when the estimate industry is ${industry}`, () => {
        estimatesApi.selectedEstimateIndustry = signal(industry);
        const component = createComponent();

        expect(component.categories()).toEqual([
          {
            name: 'Communications',
            label: 'autoCount.aiSymbolRequest.Communications',
          },
          {
            name: 'Conduits and Raceways',
            label: 'autoCount.aiSymbolRequest.ConduitsAndRaceways',
          },
          {
            name: 'Fire Alarm',
            label: 'autoCount.aiSymbolRequest.FireAlarm',
          },
          {
            name: 'Lighting Fixtures',
            label: 'autoCount.aiSymbolRequest.LightingFixtures',
          },
          {
            name: 'Motorized and HVAC Equipment',
            label: 'autoCount.aiSymbolRequest.MotorizedAndHVACEquipment',
          },
          {
            name: 'Motors and Controls',
            label: 'autoCount.aiSymbolRequest.MotorsAndControls',
          },
          {
            name: 'Outlets and Receptacles',
            label: 'autoCount.aiSymbolRequest.OutletsAndReceptacles',
          },
          {
            name: 'Power Distribution Equipment',
            label: 'autoCount.aiSymbolRequest.PowerDistributionEquipment',
          },
          {
            name: 'Security',
            label: 'autoCount.aiSymbolRequest.Security',
          },
          {
            name: 'Switches and Sensors',
            label: 'autoCount.aiSymbolRequest.SwitchesAndSensors',
          },
        ]);
      });
    });

    [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.SheetMetal].forEach((industry) => {
      it(`should return sorted categories by label when the estimate industry is ${industry}`, () => {
        estimatesApi.selectedEstimateIndustry = signal(industry);

        const component = createComponent();

        expect(component.categories()).toEqual([
          {
            name: 'Controls and Sensors',
            label: 'autoCount.aiSymbolRequest.ControlsAndSensors',
          },
          {
            name: 'Dampers',
            label: 'autoCount.aiSymbolRequest.Dampers',
          },
          {
            name: 'Ductwork',
            label: 'autoCount.aiSymbolRequest.Ductwork',
          },
          {
            name: 'Expansion Tanks',
            label: 'autoCount.aiSymbolRequest.ExpansionTanks',
          },
          {
            name: 'Fans and Blowers',
            label: 'autoCount.aiSymbolRequest.FansAndBlowers',
          },
          {
            name: 'Filters',
            label: 'autoCount.aiSymbolRequest.Filters',
          },
          {
            name: 'Fire Protection Systems',
            label: 'autoCount.aiSymbolRequest.FireProtectionSystems',
          },
          {
            name: 'Fittings',
            label: 'autoCount.aiSymbolRequest.Fittings',
          },
          {
            name: 'Grilles and Diffusers',
            label: 'autoCount.aiSymbolRequest.GrillesAndDiffusers',
          },
          {
            name: 'Heat Exchangers',
            label: 'autoCount.aiSymbolRequest.HeatExchangers',
          },
          {
            name: 'HVAC Systems',
            label: 'autoCount.aiSymbolRequest.HVACSystems',
          },
          {
            name: 'Insulation',
            label: 'autoCount.aiSymbolRequest.Insulation',
          },
          {
            name: 'Mechanical Equipment',
            label: 'autoCount.aiSymbolRequest.MechanicalEquipment',
          },
          {
            name: 'Meters',
            label: 'autoCount.aiSymbolRequest.Meters',
          },
          {
            name: 'Piping Systems',
            label: 'autoCount.aiSymbolRequest.PipingSystems',
          },
          {
            name: 'Plumbing Fixtures',
            label: 'autoCount.aiSymbolRequest.PlumbingFixtures',
          },
          {
            name: 'Pumps',
            label: 'autoCount.aiSymbolRequest.Pumps',
          },
          {
            name: 'Tanks and Storage',
            label: 'autoCount.aiSymbolRequest.TanksAndStorage',
          },
          {
            name: 'Terminal Units',
            label: 'autoCount.aiSymbolRequest.TerminalUnits',
          },
          {
            name: 'Traps and Drains',
            label: 'autoCount.aiSymbolRequest.TrapsAndDrains',
          },
          {
            name: 'Valves',
            label: 'autoCount.aiSymbolRequest.Valves',
          },
          {
            name: 'Vents and Louvers',
            label: 'autoCount.aiSymbolRequest.VentsAndLouvers',
          },
        ]);
      });
    });

    [DiscriminatorIndustry.SpecialtyConstruction, DiscriminatorIndustry.GeneralConstruction].forEach((industry) => {
      it(`should return sorted categories by label when the estimate industry is ${industry}`, () => {
        estimatesApi.selectedEstimateIndustry = signal(industry);

        const component = createComponent();

        expect(component.categories()).toEqual([
          {
            name: 'Beams',
            label: 'autoCount.aiSymbolRequest.Beams',
          },
          {
            name: 'Columns',
            label: 'autoCount.aiSymbolRequest.Columns',
          },
          {
            name: 'Doors',
            label: 'autoCount.aiSymbolRequest.Doors',
          },
          {
            name: 'Floors',
            label: 'autoCount.aiSymbolRequest.Floors',
          },
          {
            name: 'Foundations',
            label: 'autoCount.aiSymbolRequest.Foundations',
          },
          {
            name: 'Furniture',
            label: 'autoCount.aiSymbolRequest.Furniture',
          },
          {
            name: 'Roofs',
            label: 'autoCount.aiSymbolRequest.Roofs',
          },
          {
            name: 'Stairs and Elevators',
            label: 'autoCount.aiSymbolRequest.StairsAndElevators',
          },
          {
            name: 'Walls',
            label: 'autoCount.aiSymbolRequest.Walls',
          },
          {
            name: 'Windows',
            label: 'autoCount.aiSymbolRequest.Windows',
          },
        ]);
      });
    });

    it('should return empty categories when the estimate industry is not defined', () => {
      estimatesApi.selectedEstimateIndustry = signal(null);
      const component = createComponent();

      expect(component.categories()).toEqual([]);
    });
  });

  describe('cancel', () => {
    it('should reset the imgDataURL', () => {
      const component = createComponent();
      jest.spyOn(component.aiSymbolRequestForm, 'reset').mockImplementation();
      component.cancel();

      expect(component.imgDataURL).toBeUndefined();
      expect(component.submitForm).toBeFalsy();
      expect(autocountFacade.closeContext).toHaveBeenCalledExactlyOnceWith();
    });

    it('should reset the form', () => {
      const component = createComponent();

      jest.spyOn(component.aiSymbolRequestForm, 'reset').mockImplementation();

      component.cancel();

      expect(component.aiSymbolRequestForm.reset).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe('submit', () => {
    it('should reset the imgDataURL', () => {
      const component = createComponent();
      component.aiSymbolRequestForm.setValue({
        category: 'category',
        description: 'description',
      });

      component.submit();

      expect(component.imgDataURL).toBeUndefined();
      expect(component.submitForm).toBeFalsy();
      expect(autocountFacade.closeContext).toHaveBeenCalledExactlyOnceWith();
    });

    it('should reset the form if is valid', () => {
      const component = createComponent();
      component.aiSymbolRequestForm.setValue({
        category: 'category',
        description: 'description',
      });

      jest.spyOn(component.aiSymbolRequestForm, 'reset').mockImplementation();

      component.submit();

      expect(component.aiSymbolRequestForm.reset).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
