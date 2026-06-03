import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { VersionDrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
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
  readonly currentDrawing = input.required<Drawing>();
  readonly previousDrawing = input.required<Drawing>(); 

  readonly cancel = output<void>();
  readonly complete = output<void>();
  readonly inProgress = signal(false);

  constructor(
    private versionDrawingsFacade: VersionDrawingsFacade
  ) {
    this.versionDrawingsFacade.restoreDrawingVersionSuccess$.pipe(
      takeUntilDestroyed())
      .subscribe(() => {
        this.inProgress.set(false);
        this.complete.emit();
      });

    this.versionDrawingsFacade.restoreDrawingVersionErrored$.pipe(
      takeUntilDestroyed())
      .subscribe(() => {
        this.inProgress.set(false);
        this.complete.emit();
      });
  }

  closeDialog() {
    if (!this.inProgress()) {
      this.cancel.emit();
    }
  }
  
  restoreDrawing() {
    this.inProgress.set(true);
    this.versionDrawingsFacade.restoreDrawingVersion(this.previousDrawing().id, this.currentDrawing().id);        
  }
}
