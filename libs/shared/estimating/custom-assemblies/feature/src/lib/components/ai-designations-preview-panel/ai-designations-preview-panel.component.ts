import { Component, Input } from '@angular/core';
import { AiDesignationsPreviewGridComponent } from '../ai-designations-preview-grid/ai-designations-preview-grid.component';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { AISchedule } from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Component({
  selector: 'mep-ai-designations-preview-panel',
  templateUrl: './ai-designations-preview-panel.component.html',
  styleUrls: ['./ai-designations-preview-panel.component.scss'],
  imports: [
      CommonModule,
      TranslocoDirective,
      AiDesignationsPreviewGridComponent
  ],
  standalone: true

})
export class AiDesignationsPreviewPanelComponent  {

  @Input() scheduleLoaded = false;
  @Input() currentSchedule: AISchedule;


  constructor(){}
}
