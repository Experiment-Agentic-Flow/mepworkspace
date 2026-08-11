import { Component, effect, untracked, ChangeDetectionStrategy } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTooltipInfo, Viewport } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { take } from 'rxjs';

interface HoverInfo {
  title: string;
  linkData: {
    drawingId: string;
    groupId?: string;
    viewport?: Viewport;
  };
}

@Component({
  selector: 'mep-hover-panel',
  templateUrl: './hover-panel.component.html',
  styleUrls: ['./hover-panel.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HoverPanelComponent {
  hoverPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible',
  };
  displayHoverPanel: boolean;
  hoverInfoList: HoverInfo[];

  constructor(
    private annotationsApi: AnnotationsApi,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    effect(() => {
      const tooltipInfo = this.sharedGraphicalTakeoffFacade.canvasTooltip();

      // the only time we want to show the hover panel is when the tooltip info changes
      untracked(() => this.toggleHoverPanel(tooltipInfo));
    });
  }

  followLink(data: HoverInfo['linkData']) {
    this.displayHoverPanel = false;
    if (data.viewport) {
      this.sharedGraphicalTakeoffFacade.setNextDrawingViewport({
        drawingId: data.drawingId,
        viewport: data.viewport,
      });
    } else {
      this.drawingsApi.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
        const drawing = drawings.find((drawing) => drawing.id === data.drawingId);
        if (drawing) {
          this.displayHoverPanel = false;
          this.hoverInfoList = null;
          this.sharedGraphicalTakeoffFacade.selectAnnotationsByMeasurementIdsOnDrawing(
            [data.groupId],
            data.drawingId,
            false
          );
        }
      });
    }
  }

  private toggleHoverPanel(info: CanvasTooltipInfo) {
    this.displayHoverPanel = false;
    this.hoverInfoList = null;

    if (info?.display) {
      const drawings = this.drawingsApi.allActiveDrawings();

      if (info.groupType === AnnotationGroupType.linkedView) {
        if (!info.linkedView?.linkedViewPartnerDrawingId) {
          return;
        }

        const drawing = drawings.find((drawing) => drawing.id === info.linkedView.linkedViewPartnerDrawingId);
        const hoverInfo: HoverInfo = {
          title: drawing.name,
          linkData: { drawingId: info.linkedView.linkedViewPartnerDrawingId, viewport: info.linkedView.viewport },
        };

        this.hoverInfoList = [hoverInfo];
      } else {
        this.hoverInfoList = this.getMultiDrawingLinkHoverInfo(info, drawings);
      }

      this.displayHoverPanel = true;
      this.hoverPanelPosition.left = info.coords.x + 'px';
      this.hoverPanelPosition.top = info.coords.y + 'px';
    }
  }

  private getMultiDrawingLinkHoverInfo(info: CanvasTooltipInfo, drawings: Drawing[]): HoverInfo[] {
    if (!info?.multiDrawingLink || !drawings?.length) {
      return [];
    }

    const targetDrawing = drawings.find((drawing) => drawing.id === info.multiDrawingLink.linkRevisionId);

    const hoverInfoArray: HoverInfo[] = [
      {
        title: targetDrawing?.name ?? '',
        linkData: { drawingId: info.multiDrawingLink.linkRevisionId, groupId: info.multiDrawingLink.linkGroupId },
      },
    ];

    const secondaryHoverInfo = this.getSecondaryMultiDrawingLinkHoverInfo(info, drawings);
    if (secondaryHoverInfo) {
      hoverInfoArray.push(secondaryHoverInfo);
    }

    return hoverInfoArray;
  }

  // see HON-29518 for details on how a point can be linked to multiple drawings
  private getSecondaryMultiDrawingLinkHoverInfo(info: CanvasTooltipInfo, drawings: Drawing[]): HoverInfo {
    const hoverPointIndex = info.multiDrawingLink.allCounts.findIndex(
      (count) => count.revisionId === info.multiDrawingLink.thisRevisionId
    );

    const isIntermediateMultiDrawLink =
      hoverPointIndex > 0 && hoverPointIndex < info.multiDrawingLink.allCounts.length - 1;

    if (!isIntermediateMultiDrawLink) {
      return;
    }

    const thisGroupId = info.multiDrawingLink.allCounts.find(
      (count) => count.revisionId === info.multiDrawingLink.thisRevisionId
    )?.groupId;

    const currentAnnotationGroup = this.annotationsApi
      .annotationGroups()
      .find((group) => group.annotations.some((annotation) => annotation.groupId === thisGroupId));

    if (currentAnnotationGroup.annotations.length > 1) {
      return;
    }

    const targetDrawing = drawings.find(
      (drawing) => drawing.id === info.multiDrawingLink.allCounts[hoverPointIndex + 1].revisionId
    );

    return {
      title: targetDrawing?.name ?? '',
      linkData: { drawingId: targetDrawing.id, groupId: info.multiDrawingLink.allCounts[hoverPointIndex + 1].groupId },
    };
  }
}
