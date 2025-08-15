import { Component, effect } from '@angular/core';
import { AiDesignationsPreviewGridComponent } from '../ai-designations-preview-grid/ai-designations-preview-grid.component';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';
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

  schedule: AISchedule;
  scheduleName: string = '';
  scheduleLoaded = false;
  
  constructor(private aiDesignationsFacade: AiDesignationsFacade){

     effect(() => {
      const selectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing();
      const aiSchedules = this.aiDesignationsFacade.aiSchedules();
      this.scheduleLoaded = false;

      if (selectedDrawing && aiSchedules) {
        aiSchedules.forEach((schedule) => {
          if (schedule.drawingId == this.aiDesignationsFacade.aiSelectedDrawing()?.id) {
          this.schedule = {...schedule};
          this.scheduleLoaded = true;
          }
        });
      }else{
        this.scheduleLoaded = false;
      }
    });
  }
    
}
