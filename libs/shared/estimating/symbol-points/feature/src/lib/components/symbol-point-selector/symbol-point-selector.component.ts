import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Annotation, CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, map } from 'rxjs';
import { StateService } from '../../application-services/state.services';

@Component({
  selector: 'mep-symbol-point-selector',
  templateUrl: './symbol-point-selector.component.html',
  styleUrls: ['./symbol-point-selector.component.scss'],
})
export class SymbolPointSelectorComponent implements OnChanges {
  @Input() selectedAnnotation: Annotation;
  @Output() onPointStyleChanged: EventEmitter<{ circleStyle: string; symbolPointId: string }> = new EventEmitter();

  private defaultPointStyles = [
    {
      label: this.transLoco.translate('stylesFeature.style.circle'),
      circleStyle: CircleStyle.circle,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.circleOutline'),
      circleStyle: CircleStyle.circleOutline,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.cross'),
      circleStyle: CircleStyle.cross,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.diagonalCross'),
      circleStyle: CircleStyle.crossDiagonal,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.square'),
      circleStyle: CircleStyle.square,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.squareOutline'),
      circleStyle: CircleStyle.squareOutline,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.triangle'),
      circleStyle: CircleStyle.triangle,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.triangleOutline'),
      circleStyle: CircleStyle.triangleOutline,
      symbolPointId: null,
    },
  ];

  allPointStyles: { label: string; circleStyle: string; symbolPointId: string }[] = [];
  selectedPointStyle: { label: string; circleStyle: string; symbolPointId: string } = null;

  enableCustomSymbolPointsFeature$: Observable<boolean> = this.stateService.enableCustomSymbolPointsFeature$;

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private stateService: StateService,
    private transLoco: TranslocoService
  ) {
    this.symbolPointsFacade.selectedSymbolPoints$
      .pipe(
        takeUntilDestroyed(),
        map((points) => {
          return [
            ...this.defaultPointStyles,
            ...points.map((point) => ({
              label: point.name,
              circleStyle: CircleStyle.symbolPoint,
              symbolPointId: point.id,
            })),
          ].sort((a, b) => a.label.localeCompare(b.label));
        })
      )
      .subscribe((symbolPoints) => {
        this.allPointStyles = symbolPoints;
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.selectedAnnotation?.currentValue) {
      const selectedAnnotation: Annotation = changes.selectedAnnotation.currentValue;

      const pointStyle = this.allPointStyles.find(
        (ps) =>
          'circleStyle' in selectedAnnotation &&
          ps.circleStyle === selectedAnnotation.circleStyle &&
          ps.symbolPointId === (selectedAnnotation.symbolPointId || null)
      );
      this.selectedPointStyle = pointStyle;
    }
  }

  onSelectedPointStyleChanged(value: { label: string; circleStyle: string; symbolPointId: string }) {
    const newSelectedPointStyle: { label: string; circleStyle: string; symbolPointId: string } = value;

    if (newSelectedPointStyle === this.selectedPointStyle) {
      return;
    }

    this.onPointStyleChanged.emit({
      circleStyle: newSelectedPointStyle.circleStyle,
      symbolPointId: newSelectedPointStyle.symbolPointId,
    });
  }

  onManageSymbolPoint() {
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.drawing });
  }
}
