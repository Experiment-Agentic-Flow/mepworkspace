import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';
import { DxPopupModule } from 'devextreme-angular';

export const downloadDrawings_horizontalLengths_settingsKey = 'downloadDrawings_horizontalLengths';
export const downloadDrawings_verticalLengths_settingsKey = 'downloadDrawings_verticalLengths';
export const downloadDrawings_legend_settingsKey = 'downloadDrawings_legend';

@Component({
  selector: 'mep-restore-drawing',
  imports: [DxPopupModule, FormsModule, TranslocoDirective, SharedUserInterfaceMepSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './restore-drawing.component.html',
  styleUrl: './restore-drawing.component.scss',
})
export class RestoreDrawingComponent { 
  readonly currentDrawing = input.required<Drawing>();
  readonly previousDrawing = input.required<Drawing>(); 
  readonly done = output<void>();
  

  readonly inProgress = signal(false);

  onPopupHidden() {
    if (!this.inProgress()) {
      this.done.emit();
    }
  }
  
  restoreDrawing() {
    this.inProgress.set(true);
    
    this.inProgress.set(false);
    this.done.emit();
  }
}
