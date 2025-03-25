import { CommonModule } from '@angular/common';
import { Component, computed, effect } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AutocountFacade, SharedAutocountDataAccessModule } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { AutocountImageService } from '../../application-services/autocount-image.service';

@Component({
  selector: 'mep-ai-symbol-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoDirective, SharedAutocountDataAccessModule, NgSelectModule],
  templateUrl: './ai-symbol-request.component.html',
  styleUrl: './ai-symbol-request.component.scss',
})
export class AiSymbolRequestComponent {
  imgDataURL: string;
  categories = computed(() => {
    const industry = this.estimatesApi.selectedEstimateIndustry();

    switch (industry) {
      case DiscriminatorIndustry.Electrical:
      case DiscriminatorIndustry.ICT:
        return [
          {
            name: 'Conduits and Raceways',
            label: this.transloco.translate('autoCount.aiSymbolRequest.ConduitsAndRaceways'),
          },
          {
            name: 'Lighting Fixtures',
            label: this.transloco.translate('autoCount.aiSymbolRequest.LightingFixtures'),
          },
          {
            name: 'Outlets and Receptacles',
            label: this.transloco.translate('autoCount.aiSymbolRequest.OutletsAndReceptacles'),
          },
          {
            name: 'Switches and Sensors',
            label: this.transloco.translate('autoCount.aiSymbolRequest.SwitchesAndSensors'),
          },
          {
            name: 'Motors and Controls',
            label: this.transloco.translate('autoCount.aiSymbolRequest.MotorsAndControls'),
          },
          {
            name: 'Motorized and HVAC Equipment',
            label: this.transloco.translate('autoCount.aiSymbolRequest.MotorizedAndHVACEquipment'),
          },
          { name: 'Security', label: this.transloco.translate('autoCount.aiSymbolRequest.Security') },
          { name: 'Fire Alarm', label: this.transloco.translate('autoCount.aiSymbolRequest.FireAlarm') },
          {
            name: 'Power Distribution Equipment',
            label: this.transloco.translate('autoCount.aiSymbolRequest.PowerDistributionEquipment'),
          },
          {
            name: 'Communications',
            label: this.transloco.translate('autoCount.aiSymbolRequest.Communications'),
          },
        ].sort((a, b) => a.label.localeCompare(b.label));
      case DiscriminatorIndustry.Mechanical:
      case DiscriminatorIndustry.SheetMetal:
        return [
          { name: 'HVAC Systems', label: this.transloco.translate('autoCount.aiSymbolRequest.HVACSystems') },
          { name: 'Ductwork', label: this.transloco.translate('autoCount.aiSymbolRequest.Ductwork') },
          { name: 'Piping Systems', label: this.transloco.translate('autoCount.aiSymbolRequest.PipingSystems') },
          { name: 'Valves', label: this.transloco.translate('autoCount.aiSymbolRequest.Valves') },
          { name: 'Fittings', label: this.transloco.translate('autoCount.aiSymbolRequest.Fittings') },
          { name: 'Pumps', label: this.transloco.translate('autoCount.aiSymbolRequest.Pumps') },
          {
            name: 'Fans and Blowers',
            label: this.transloco.translate('autoCount.aiSymbolRequest.FansAndBlowers'),
          },
          { name: 'Heat Exchangers', label: this.transloco.translate('autoCount.aiSymbolRequest.HeatExchangers') },
          { name: 'Terminal Units', label: this.transloco.translate('autoCount.aiSymbolRequest.TerminalUnits') },
          {
            name: 'Controls and Sensors',
            label: this.transloco.translate('autoCount.aiSymbolRequest.ControlsAndSensors'),
          },
          { name: 'Meters', label: this.transloco.translate('autoCount.aiSymbolRequest.Meters') },
          { name: 'Insulation', label: this.transloco.translate('autoCount.aiSymbolRequest.Insulation') },
          {
            name: 'Fire Protection Systems',
            label: this.transloco.translate('autoCount.aiSymbolRequest.FireProtectionSystems'),
          },
          { name: 'Plumbing Fixtures', label: this.transloco.translate('autoCount.aiSymbolRequest.PlumbingFixtures') },
          {
            name: 'Mechanical Equipment',
            label: this.transloco.translate('autoCount.aiSymbolRequest.MechanicalEquipment'),
          },
          { name: 'Vents and Louvers', label: this.transloco.translate('autoCount.aiSymbolRequest.VentsAndLouvers') },
          {
            name: 'Grilles and Diffusers',
            label: this.transloco.translate('autoCount.aiSymbolRequest.GrillesAndDiffusers'),
          },
          { name: 'Expansion Tanks', label: this.transloco.translate('autoCount.aiSymbolRequest.ExpansionTanks') },
          { name: 'Filters', label: this.transloco.translate('autoCount.aiSymbolRequest.Filters') },
          { name: 'Dampers', label: this.transloco.translate('autoCount.aiSymbolRequest.Dampers') },
          { name: 'Traps and Drains', label: this.transloco.translate('autoCount.aiSymbolRequest.TrapsAndDrains') },
          {
            name: 'Tanks and Storage',
            label: this.transloco.translate('autoCount.aiSymbolRequest.TanksAndStorage'),
          },
        ].sort((a, b) => a.label.localeCompare(b.label));
      case DiscriminatorIndustry.SpecialtyConstruction:
      case DiscriminatorIndustry.GeneralConstruction:
        return [
          { name: 'Foundations', label: this.transloco.translate('autoCount.aiSymbolRequest.Foundations') },
          { name: 'Walls', label: this.transloco.translate('autoCount.aiSymbolRequest.Walls') },
          { name: 'Columns', label: this.transloco.translate('autoCount.aiSymbolRequest.Columns') },
          { name: 'Beams', label: this.transloco.translate('autoCount.aiSymbolRequest.Beams') },
          { name: 'Roofs', label: this.transloco.translate('autoCount.aiSymbolRequest.Roofs') },
          { name: 'Floors', label: this.transloco.translate('autoCount.aiSymbolRequest.Floors') },
          {
            name: 'Stairs and Elevators',
            label: this.transloco.translate('autoCount.aiSymbolRequest.StairsAndElevators'),
          },
          { name: 'Doors', label: this.transloco.translate('autoCount.aiSymbolRequest.Doors') },
          { name: 'Windows', label: this.transloco.translate('autoCount.aiSymbolRequest.Windows') },
          { name: 'Furniture', label: this.transloco.translate('autoCount.aiSymbolRequest.Furniture') },
        ].sort((a, b) => a.label.localeCompare(b.label));
      default:
        return [];
    }
  });

  aiSymbolRequestForm = new FormGroup({
    category: new FormControl<string>(null, [Validators.required]),
    description: new FormControl<string>(null, [Validators.required]),
  });

  submitForm = false;

  constructor(
    private autocountFacade: AutocountFacade,
    private autocountImageService: AutocountImageService,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private transloco: TranslocoService
  ) {
    effect(async () => {
      const context = this.autocountFacade.activeContext();

      if (context?.type === AutocountContextType.DefiningAISymbolRequest) {
        const drawing = this.drawingsApi.selectedDrawing();
        const imageDataUrls = await this.autocountImageService.getCroppedImageDataURLs(
          [context.area],
          drawing.pngPath,
          0,
          drawing.rotation
        );
        this.imgDataURL = imageDataUrls[0];
      }
    });
  }

  cancel() {
    this.reset();
  }

  submit() {
    this.submitForm = true;

    if (this.aiSymbolRequestForm.valid) {
      this.reset();
    }
  }

  private reset() {
    this.imgDataURL = undefined;
    this.submitForm = false;
    // reset the form
    this.aiSymbolRequestForm.reset();
    this.autocountFacade.closeContext();
  }
}
