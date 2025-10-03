import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-link-to-estimating',
  imports: [CommonModule, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (canLinkToEstimating() && selectionInfo(); as selectionInfo) {
      <div
        [ngStyle]="{
          left: selectionInfo.coords.x + 'px',
          top: selectionInfo.coords.y + 'px',
        }"
        *transloco="let t; read: 'sharedGraphicalTakeoffFeature.annotationLinkToast'"
      >
        <button data-test-id="linkToEstimatingButton" (click)="linkToEstimating()">{{ t('linkButton') }}</button>
      </div>
    }
  `,
  styleUrls: ['./link-to-estimating.component.scss'],
})
export class LinkToEstimatingComponent {
  private readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);

  readonly selectionInfo = this.sharedGraphicalTakeoffFacade.selectionInfo;
  readonly canLinkToEstimating = this.sharedGraphicalTakeoffFacade.canLinkToEstimating;

  linkToEstimating() {
    this.sharedGraphicalTakeoffFacade.linkToEstimating();
  }
}
