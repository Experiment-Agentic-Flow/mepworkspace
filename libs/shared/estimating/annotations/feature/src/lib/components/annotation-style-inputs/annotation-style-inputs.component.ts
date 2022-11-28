import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { linePatternMap } from '@hcworkspace/shared/canvas-framework/model';
import { CIRCLE_STYLES, LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationPropertiesToUpdate } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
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
  private readonly unsubscribe$ = new Subject();

  updateAnnotationStyleForm: FormGroup;
  selectedAnnotationIds: string[];
  groupId: string;
  currentLinePattern: any;
  submitted = false;

  private defaultPointStyles = [
    {
      label: this.transLoco.translate('stylesFeature.style.circle'),
      pointStyle: CIRCLE_STYLES.circle,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.circleOutline'),
      pointStyle: CIRCLE_STYLES.circleOutline,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.cross'),
      pointStyle: CIRCLE_STYLES.cross,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.diagonalCross'),
      pointStyle: CIRCLE_STYLES.crossDiagonal,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.square'),
      pointStyle: CIRCLE_STYLES.square,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.squareOutline'),
      pointStyle: CIRCLE_STYLES.squareOutline,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.triangle'),
      pointStyle: CIRCLE_STYLES.triangle,
      symbolPointId: null,
    },
    {
      label: this.transLoco.translate('stylesFeature.style.triangleOutline'),
      pointStyle: CIRCLE_STYLES.triangleOutline,
      symbolPointId: null,
    },
  ];

  readonly fontWeightList: { value: string; label: string }[] = [
    { value: 'normal', label: 'Regular' },
    { value: 'bold', label: 'Bold' },
  ];

  allPointStyles: { label: string; pointStyle: string; symbolPointId: string }[] = [];
  selectedPointStyle: { label: string; pointStyle: string; symbolPointId: string } = null;

  selectedAnnotations$ = combineLatest([
    this.annotationsFacade.selectedAnnotationGroup$,
    this.annotationsFacade.selectedAnnotationIds$,
  ]).pipe(
    map(([selectedAnnotationGroup, selectedAnnotationIds]) => {
      this.selectedAnnotationIds = selectedAnnotationIds;
      return selectedAnnotationGroup?.annotations.filter((a) => selectedAnnotationIds.includes(a.id));
    })
  );

  get formControls(): { [key: string]: AbstractControl } {
    return this.updateAnnotationStyleForm.controls;
  }
  get pointSize() {
    return this.updateAnnotationStyleForm.get('pointSize');
  }
  get pointLabel() {
    return this.updateAnnotationStyleForm.get('pointLabel');
  }
  get linePattern(): AbstractControl {
    return this.updateAnnotationStyleForm.get('linePattern');
  }
  get strokeWidth() {
    return this.updateAnnotationStyleForm.get('strokeWidth');
  }
  get transparency() {
    return this.updateAnnotationStyleForm.get('transparency');
  }
  get fontFamilyControl() {
    return this.updateAnnotationStyleForm.get('fontFamily');
  }
  get fontSizeControl() {
    return this.updateAnnotationStyleForm.get('fontSize');
  }
  get fontWeightControl() {
    return this.updateAnnotationStyleForm.get('fontWeight');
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
    map((groupType: string) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidthValidation');

      if ([GROUP_TYPE.highlighter, GROUP_TYPE.highlighterLine].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterValidation');
      }

      return label;
    })
  );

  linePatterns = [
    { label: this.transLoco.translate('stylesFeature.style.solid'), name: LinePatternType.Solid },
    { label: this.transLoco.translate('stylesFeature.style.dashed'), name: LinePatternType.Dashed },
    { label: this.transLoco.translate('stylesFeature.style.dotted'), name: LinePatternType.Dotted },
    { label: this.transLoco.translate('stylesFeature.style.dashDot'), name: LinePatternType.DashDot },
  ];

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private transLoco: TranslocoService,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    this.symbolPointsFacade.selectedSymbolPoints$
      .pipe(
        map((points) => {
          return [
            ...this.defaultPointStyles,
            ...points.map((point) => ({
              label: point.name,
              pointStyle: CIRCLE_STYLES.symbolPoint,
              symbolPointId: point.id,
            })),
          ].sort((a, b) => a.label.localeCompare(b.label));
        })
      )
      .subscribe((symbolPoints) => {
        this.allPointStyles = symbolPoints;
      });
  }

  ngOnInit(): void {
    this.updateAnnotationStyleForm = new FormGroup({
      pointSize: new FormControl({ value: 0, disabled: false }, [
        Validators.required,
        Validators.min(1),
        Validators.max(200),
      ]),
      pointLabel: new FormControl({ value: '', disabled: false }),
      linePattern: new FormControl({ value: this.linePatterns[0].name, disabled: false }, [Validators.required]),
      strokeWidth: new FormControl({ value: 0, disabled: false }, [
        Validators.required,
        Validators.min(1),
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
        const selectedAnnotation = selectedAnnotations[0];

        let linePatternIndex = this.linePatterns.findIndex(
          (linePattern) => selectedAnnotation.linePattern.name === linePattern.label
        );
        linePatternIndex = linePatternIndex === -1 ? 0 : linePatternIndex;

        if (selectedAnnotation) {
          const pointStyle = this.allPointStyles.find(
            (ps) =>
              ps.pointStyle === selectedAnnotation.circleStyle &&
              ps.symbolPointId === (selectedAnnotation?.symbolPointId || null)
          );
          this.selectedPointStyle = pointStyle;

          this.updateAnnotationStyleForm.setValue(
            {
              pointSize: [selectedAnnotation.radius ? selectedAnnotation.radius : 0],
              pointLabel: [selectedAnnotation.pointText],
              linePattern: this.linePatterns[linePatternIndex].name,
              strokeWidth: [selectedAnnotation.strokeWidth],
              transparency: [this.opacityToTransparency(selectedAnnotation.opacity)],
              fontFamily: selectedAnnotation.fontFamily,
              fontSize: selectedAnnotation.fontSize,
              fontWeight: selectedAnnotation.fontWeight,
            },
            { emitEvent: false }
          );
        }
      }
    });
  }

  ngAfterViewInit() {
    this.pointSize.valueChanges
      .pipe(
        distinctUntilChanged(),
        map((radius: number) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            radius,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;

        if (this.formControls.pointSize.errors) {
          return;
        }

        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.linePattern.valueChanges
      .pipe(
        distinctUntilChanged(),
        map((linePatternType: LinePatternType) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            linePattern: linePatternMap[linePatternType],
            baseStrokeDashArray: linePatternMap[linePatternType].strokeDashArray,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((props) => {
        this.submitted = true;

        if (this.formControls.linePattern.errors) {
          return;
        }

        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.strokeWidth.valueChanges
      .pipe(
        distinctUntilChanged(),
        map((strokeWidth: number) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            strokeWidth,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;

        if (this.formControls.strokeWidth.errors) {
          return;
        }

        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.transparency.valueChanges
      .pipe(
        distinctUntilChanged(),
        map((transparency: number) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            opacity: transparency <= 100 && transparency >= 0 ? (100 - transparency) / 100 : 1,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;

        if (this.formControls.transparency.errors) {
          return;
        }

        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.pointLabel.valueChanges
      .pipe(
        distinctUntilChanged(),
        map((pointLabel: string) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            pointText: pointLabel,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;

        if (this.formControls.pointLabel.errors) {
          return;
        }

        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.fontFamilyControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        filter(() => {
          return !Boolean(this.fontFamilyControl.errors);
        }),
        map((fontFamily: string) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            fontFamily: fontFamily,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;
        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.fontSizeControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        filter(() => {
          return !Boolean(this.fontSizeControl.errors);
        }),
        map((fontSize: string) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            fontSize: fontSize,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;
        this.annotationsFacade.updateAnnotationProperties(props);
      });

    this.fontWeightControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        filter(() => {
          return !Boolean(this.fontWeightControl.errors);
        }),
        map((fontWeight: string) => {
          const props: AnnotationPropertiesToUpdate = {
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            fontWeight: fontWeight,
          };
          return props;
        }),
        takeUntil(this.unsubscribe$),
        debounceTime(1000)
      )
      .subscribe((props) => {
        this.submitted = true;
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
