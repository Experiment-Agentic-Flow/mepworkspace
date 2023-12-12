import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AnnotationType,
  CircleStyle,
  DEFAULT_POINT_TEXT_BACKGROUND,
  DEFAULT_POINT_TEXT_COLOR,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationsConstants,
  LinePattern,
  LinePatternProvider,
} from '@hcworkspace/shared/estimating/annotations/util';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';
const { GROUP_TYPE, TYPE } = AnnotationsConstants;

@Component({
  selector: 'mep-annotation-style-inputs',
  templateUrl: './annotation-style-inputs.component.html',
  styleUrls: ['./annotation-style-inputs.component.scss'],
})
export class AnnotationStyleInputsComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly unsubscribe$ = new Subject<void>();
  private selectedAnnotationGroup: AnnotationGroup;

  updateAnnotationStyleForm: FormGroup;
  selectedAnnotationIds: string[];
  groupId: string;
  currentLinePattern: any;

  private defaultPointStyles = [
    {
      label: this.transLoco.translate('stylesFeature.style.circle'),
      pointStyle: CircleStyle.circle,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.circleOutline'),
      pointStyle: CircleStyle.circleOutline,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.cross'),
      pointStyle: CircleStyle.cross,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.diagonalCross'),
      pointStyle: CircleStyle.crossDiagonal,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.square'),
      pointStyle: CircleStyle.square,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.squareOutline'),
      pointStyle: CircleStyle.squareOutline,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.triangle'),
      pointStyle: CircleStyle.triangle,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.triangleOutline'),
      pointStyle: CircleStyle.triangleOutline,
      symbolPointId: null,
    },
  ];

  readonly fontFamilyList = [
    'Arial',
    'Comic Sans',
    'Courier',
    'Courier New',
    'Georgia',
    'Helvetica',
    'Impact',
    'Monaco',
    'Myriad Pro',
    'Optima',
    'Times New Roman',
    'Verdana',
    'Wingdings',
  ];

  readonly fontSizeList = ['12', '14', '16', '18', '20', '24', '32'];

  readonly fontWeightList: { value: string; label: string }[] = [
    { value: 'normal', label: this.transLoco.translate('stylesFeature.style.fontWeightRegular') },
    { value: 'bold', label: this.transLoco.translate('stylesFeature.style.fontWeightBold') },
  ];

  allPointStyles: { label: string; pointStyle: string; symbolPointId: string }[] = [];
  selectedPointStyle: { label: string; pointStyle: string; symbolPointId: string } = null;

  defaultPointTextColor = DEFAULT_POINT_TEXT_COLOR;
  defaultPointTextBackground = DEFAULT_POINT_TEXT_BACKGROUND;

  selectedAnnotations$ = combineLatest([
    this.annotationsFacade.selectedAnnotationGroup$,
    this.annotationsFacade.selectedAnnotationIds$,
  ]).pipe(
    map(([selectedAnnotationGroup, selectedAnnotationIds]) => {
      this.selectedAnnotationGroup = selectedAnnotationGroup;
      this.selectedAnnotationIds = selectedAnnotationIds;
      return selectedAnnotationGroup?.annotations.filter((a) => selectedAnnotationIds.includes(a.id));
    })
  );

  get formControls(): { [key: string]: AbstractControl } {
    return this.updateAnnotationStyleForm.controls;
  }

  canApplyPointSize$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        [GROUP_TYPE.pointGroup, GROUP_TYPE.searchResults, GROUP_TYPE.connectedLine, GROUP_TYPE.arrow].includes(
          annotationGroupType
        ) && selectedAnnotations[0]?.type === TYPE.circle
      );
    })
  );

  canApplyPointLabel$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        [GROUP_TYPE.pointGroup, GROUP_TYPE.searchResults, GROUP_TYPE.connectedLine].includes(annotationGroupType) &&
        selectedAnnotations[0]?.type === TYPE.circle
      );
    })
  );

  // Line pattern only applies on
  canApplyLinePattern$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [
        GROUP_TYPE.rectangleWorkspace,
        GROUP_TYPE.polygonWorkspace,
        GROUP_TYPE.areaAnnotation,
        GROUP_TYPE.connectedPolygon,
        GROUP_TYPE.rectangle,
        GROUP_TYPE.connectedLine,
        GROUP_TYPE.arrow,
        GROUP_TYPE.dimensionLine,
      ].includes(groupType);
    })
  );

  canApplyFontFamily$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [GROUP_TYPE.stickyNote].includes(groupType);
    })
  );

  canApplyFontSize$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [GROUP_TYPE.stickyNote].includes(groupType);
    })
  );

  canApplyFontWeight$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [GROUP_TYPE.stickyNote].includes(groupType);
    })
  );

  canApplyStrokeWidth$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        [
          GROUP_TYPE.polygonWorkspace,
          GROUP_TYPE.rectangleWorkspace,
          GROUP_TYPE.areaAnnotation,
          GROUP_TYPE.polygonCircle,
          GROUP_TYPE.connectedPolygon,
          GROUP_TYPE.rectangle,
          GROUP_TYPE.circle,
          GROUP_TYPE.pointGroup,
          GROUP_TYPE.searchResults,
          GROUP_TYPE.connectedLine,
          GROUP_TYPE.arrow,
          GROUP_TYPE.highlighter,
          GROUP_TYPE.highlighterLine,
        ].includes(annotationGroupType) ||
        (GROUP_TYPE.dimensionLine === annotationGroupType && selectedAnnotations[0]?.type === TYPE.line)
      );
    })
  );

  canApplyTransparency$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [
        GROUP_TYPE.polygonWorkspace,
        GROUP_TYPE.rectangleWorkspace,
        GROUP_TYPE.areaAnnotation,
        GROUP_TYPE.polygonCircle,
        GROUP_TYPE.connectedPolygon,
        GROUP_TYPE.rectangle,
        GROUP_TYPE.circle,
        GROUP_TYPE.pointGroup,
        GROUP_TYPE.searchResults,
        GROUP_TYPE.connectedLine,
        GROUP_TYPE.arrow,
        GROUP_TYPE.highlighter,
        GROUP_TYPE.highlighterLine,
        GROUP_TYPE.stickyNote,
      ].includes(groupType);
    })
  );

  getWidthLabel$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType: string) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidth');

      if ([GROUP_TYPE.highlighter, GROUP_TYPE.highlighterLine].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterWidth');
      }

      return label;
    })
  );

  getStrokeWidthRequiredMessage$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType: string) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidthRequired');

      if ([GROUP_TYPE.highlighter, GROUP_TYPE.highlighterLine].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterWidthRequired');
      }

      return label;
    })
  );

  getStrokeWidthValidationMessage$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidthValidation');

      if ([GROUP_TYPE.highlighter, GROUP_TYPE.highlighterLine].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterValidation');
      }

      return label;
    })
  );

  linePatterns: LinePattern[];

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private transLoco: TranslocoService,
    private symbolPointsFacade: SymbolPointsFacade,
    private linePatternsOptions: LinePatternProvider
  ) {
    console.log('AnnotationStyleInputsComponent');
    this.symbolPointsFacade.selectedSymbolPoints$
      .pipe(
        map((points) => {
          console.log('points', points);
          console.log('this.defaultPointStyles', this.defaultPointStyles);
          return [
            ...this.defaultPointStyles,
            ...points.map((point) => ({
              label: point.name,
              pointStyle: CircleStyle.symbolPoint,
              symbolPointId: point.id,
            })),
          ].sort((a, b) => a.label.localeCompare(b.label));
        })
      )
      .subscribe((symbolPoints) => {
        console.log('symbolPoints', symbolPoints);
        this.allPointStyles = symbolPoints;
      });

    this.linePatterns = this.linePatternsOptions.getLinePatterns('stylesFeature');
  }

  ngOnInit(): void {
    this.updateAnnotationStyleForm = new FormGroup({
      radius: new FormControl({ value: 0, disabled: false }, [
        Validators.required,
        Validators.min(1),
        Validators.max(200),
      ]),
      pointText: new FormControl({ value: '', disabled: false }),
      linePattern: new FormControl({ value: this.linePatterns[0].linePatternType, disabled: false }, [
        Validators.required,
      ]),
      strokeWidth: new FormControl({ value: 0, disabled: false }, [
        Validators.required,
        Validators.min(0.1),
        Validators.max(50),
      ]),
      transparency: new FormControl({ value: 0, disabled: false }),
      fontFamily: new FormControl('', [Validators.required]),
      fontSize: new FormControl('', [Validators.required]),
      fontWeight: new FormControl('', [Validators.required]),
    });

    this.selectedAnnotations$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedAnnotations) => {
      if (selectedAnnotations && selectedAnnotations.length > 0) {
        this.groupId = selectedAnnotations[0].groupId;
        let selectedAnnotation = selectedAnnotations[0];

        // we have multi selection on canvas
        if (selectedAnnotations.length > 0) {
          if (
            selectedAnnotation.groupType === AnnotationGroupType.lineHighlighter &&
            selectedAnnotation.type === AnnotationType.circle
          ) {
            const lineId = selectedAnnotation.connectionIds.find((connection) => connection.attach === 'start')?.lineId;

            if (lineId) {
              selectedAnnotation = this.selectedAnnotationGroup.annotations.find((a) => a.id === lineId);
            }
          }
        }

        if (selectedAnnotation) {
          const pointStyle = this.allPointStyles.find(
            (ps) =>
              'circleStyle' in selectedAnnotation &&
              ps.pointStyle === selectedAnnotation.circleStyle &&
              ps.symbolPointId === (selectedAnnotation.symbolPointId || null)
          );
          this.selectedPointStyle = pointStyle;

          this.updateAnnotationStyleForm.setValue(
            {
              radius: ('radius' in selectedAnnotation && selectedAnnotation.radius) || null,
              pointText: ('pointText' in selectedAnnotation && selectedAnnotation.pointText) || null,
              linePattern: LinePatternProvider.getLinePatternTypeFromStrokeDashArray(
                'baseStrokeDashArray' in selectedAnnotation ? selectedAnnotation.baseStrokeDashArray : null
              ),
              strokeWidth: selectedAnnotation.strokeWidth,
              transparency: this.opacityToTransparency(selectedAnnotation.opacity),
              fontFamily: ('fontFamily' in selectedAnnotation && selectedAnnotation.fontFamily) || null,
              fontSize: ('fontSize' in selectedAnnotation && selectedAnnotation.fontSize) || null,
              fontWeight: ('fontWeight' in selectedAnnotation && selectedAnnotation.fontWeight) || null,
            },
            { emitEvent: false }
          );
        }
      }
    });
  }

  ngAfterViewInit() {
    this.updateAnnotationStyleForm.valueChanges
      .pipe(
        distinctUntilChanged(),
        filter(() => {
          return !Object.values(this.updateAnnotationStyleForm.controls).some((c) => c.dirty && c.invalid);
        }),
        map((values) => {
          const newValues = { ...values };

          Object.keys(newValues).forEach((key: string) => {
            if (newValues[key] === null || newValues[key] === undefined) {
              delete newValues[key];
            }
          });

          if (newValues.linePattern > -1) {
            const linePatternType = newValues.linePattern;
            const linePattern = LinePatternProvider.getLinePatternFromLinePatternType(linePatternType);
            newValues.linePattern = linePattern;
            newValues.baseStrokeDashArray = linePattern.strokeDashArray;
          } else {
            delete newValues.linePattern;
          }

          if (newValues.transparency > -1) {
            newValues.opacity =
              newValues.transparency <= 100 && newValues.transparency >= 0 ? (100 - newValues.transparency) / 100 : 1;

            delete newValues.transparency;
          }

          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            ...newValues,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.annotationsFacade.updateAnnotationProperties(props);
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onPointStyleChanged(event: { value: { label: string; pointStyle: string; symbolPointId: string } }) {
    const newSelectedPointStyle: { label: string; pointStyle: string; symbolPointId: string } = event.value;

    if (newSelectedPointStyle === this.selectedPointStyle) {
      return;
    }

    this.annotationsFacade.updateAnnotationProperties({
      groupId: this.groupId,
      selectedAnnotationIds: this.selectedAnnotationIds,
      circleStyle: newSelectedPointStyle.pointStyle,
      symbolPointId: newSelectedPointStyle.symbolPointId,
    });
  }

  private opacityToTransparency(opacity: number) {
    return opacity < 1 && opacity >= 0 ? +((1 - opacity) * 100).toFixed(0) : 0;
  }
}
