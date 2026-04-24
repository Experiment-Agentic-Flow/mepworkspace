import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
@Component({
  selector: 'mep-restore-drawing',
  imports: [DxPopupModule, FormsModule, TranslocoDirective, SharedUserInterfaceMepSpinnerModule],  
  templateUrl: './restore-drawing.component.html',
  styleUrl: './restore-drawing.component.scss',
})
export class RestoreDrawingComponent { 
  readonly currentDrawing = input.required<Drawing | undefined>();
  readonly previousDrawing = input.required<Drawing | undefined>(); 
  readonly done = output<void>();
  

  readonly inProgress = signal(false);

  closeDialog() {
    if (!this.inProgress()) {
      this.done.emit();
    }
  }
  
  restoreDrawing() {
    //to be implemented in later PR
    console.log('Restore drawing version clicked');
  }
}
