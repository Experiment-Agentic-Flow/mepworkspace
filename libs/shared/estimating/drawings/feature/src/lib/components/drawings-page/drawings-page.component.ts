import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, computed, inject, OnDestroy } from '@angular/core';
import { DrawingsConfigService } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DrawingsPageCardComponent } from './card/drawings-page-card.component';
import { NoDrawingsComponent } from './no-drawings.component';
import { DrawingsPageToolbarComponent } from './toolbar/drawings-page-toolbar.component';

@Component({
  imports: [
    DrawingsPageCardComponent,
    DrawingsPageToolbarComponent,
    NoDrawingsComponent,
    ScrollingModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  template: `
    <div [mepSpinner]="isBusy()!" mepSpinnerSize="large"></div>

    <mep-drawings-page-toolbar />

    @if (noDrawings()) {
      @defer (on timer(400ms)) {
        <mep-no-drawings />
      }
    } @else {
      <cdk-virtual-scroll-viewport itemSize="130">
        <hr style="border: 4px solid transparent; margin: 0;" />
        <mep-drawings-page-card
          *cdkVirtualFor="let drawingId of filteredDrawingIds(); let i = index"
          [drawingId]="drawingId"
          [attr.data-test-id]="'drawing-card-' + i"
        />
        <hr style="border: 4px solid transparent; margin: 0;" />
      </cdk-virtual-scroll-viewport>
    }
  `,
  styleUrl: './drawings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawingsPageComponent implements OnDestroy {
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly drawingsConfigService = inject(DrawingsConfigService);
  private readonly estimatesApi = inject(EstimatesApi);

  protected readonly noDrawings = this.drawingsFacade.noDrawings;
  protected readonly filteredDrawingIds = computed(() => {
    return this.drawingsFacade
      .filteredActiveDrawings()
      .map((drawing) => drawing.id)
      .filter(Boolean /* filter out "No drawing" (id is null) */);
  });

  protected readonly isBusy = computed(() => {
    return this.drawingsConfigService.showSpinnerDuringScaleChange() && this.drawingsFacade.isScaleChangeInProgress();
  });

  constructor() {
    this.drawingsFacade.drawingsPageInitialized(this.estimatesApi.selectedEstimateId());
  }

  ngOnDestroy() {
    this.drawingsFacade.drawingsPageDestroyed(this.estimatesApi.selectedEstimateId());
  }
}
