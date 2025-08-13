import { Component, effect } from '@angular/core';
import { AiDesignationsPreviewGridComponent } from '../ai-designations-preview-grid/ai-designations-preview-grid.component';
import { CommonModule } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';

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

  designations: Designation[] = [];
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
          this.designations = [...schedule.designations];
          this.scheduleName = schedule.name;
          this.scheduleLoaded = true;
          }
        });
      }else{
        this.scheduleLoaded = false;
      }
    });
  }
    
}
