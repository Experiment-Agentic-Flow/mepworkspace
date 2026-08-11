import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationType,
  CircleStyle,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { TranslocoService } from '@jsverse/transloco';
import { map } from 'rxjs';

@Component({
  selector: 'mep-symbol-point-selector',
  templateUrl: './symbol-point-selector.component.html',
  styleUrls: ['./symbol-point-selector.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SymbolPointSelectorComponent implements OnChanges {
  @Input() selectedAnnotations: Annotation[];
  @Output() onPointStyleChanged: EventEmitter<{ circleStyle: CircleStyle; symbolPointId: string }> = new EventEmitter();

  private readonly defaultPointStyles = [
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

  allPointStyles: { label: string; circleStyle: CircleStyle; symbolPointId: string }[] = [];
  selectedPointStyle: { label: string; circleStyle: CircleStyle; symbolPointId: string } = null;
  areDifferentValuesForCircleStyle = false;

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private transLoco: TranslocoService
  ) {
    this.symbolPointsFacade.allSelectedSymbolPoints$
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

  private readonly circleStyleFilter = (annotation: Annotation): boolean => {
    return (
      'circleStyle' in annotation &&
      [
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
      ].includes(annotation.groupType) &&
      annotation.type === AnnotationType.circle
    );
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.selectedAnnotations?.currentValue) {
      const allSelectedAnnotations: Annotation[] = changes.selectedAnnotations.currentValue.filter(
        this.circleStyleFilter
      );

      const selectedAnnotation = allSelectedAnnotations[0];

      if (!selectedAnnotation) {
        this.selectedPointStyle = null;
        return;
      }

      this.areDifferentValuesForCircleStyle = allSelectedAnnotations.some(
        (annotation) =>
          'circleStyle' in annotation &&
          'circleStyle' in selectedAnnotation &&
          (annotation.circleStyle !== selectedAnnotation.circleStyle ||
            annotation.symbolPointId !== selectedAnnotation.symbolPointId)
      );

      let pointStyle: { label: string; circleStyle: CircleStyle; symbolPointId: string } = null;

      if (!this.areDifferentValuesForCircleStyle) {
        pointStyle = this.allPointStyles.find(
          (ps) =>
            'circleStyle' in selectedAnnotation &&
            ps.circleStyle === selectedAnnotation.circleStyle &&
            ps.symbolPointId === (selectedAnnotation.symbolPointId || null)
        );
      }
      this.selectedPointStyle = pointStyle;
    }
  }

  onSelectedPointStyleChanged(value: { label: string; circleStyle: CircleStyle; symbolPointId: string }) {
    const newSelectedPointStyle: { label: string; circleStyle: CircleStyle; symbolPointId: string } = value;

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
