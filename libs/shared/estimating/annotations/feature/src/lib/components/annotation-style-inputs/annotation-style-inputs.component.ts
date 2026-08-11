import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AnnotationType,
  CircleStyle,
  DEFAULT_POINT_TEXT_BACKGROUND,
  DEFAULT_POINT_TEXT_COLOR,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  LinePattern,
  LinePatternProvider,
  SelectedAnnotationsHelper,
} from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-style-inputs',
  templateUrl: './annotation-style-inputs.component.html',
  styleUrls: ['./annotation-style-inputs.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationStyleInputsComponent implements OnDestroy, AfterViewInit {
  @ViewChild('angleInput') angleInputCtrl: ElementRef<HTMLInputElement>;

  private readonly unsubscribe$ = new Subject<void>();
  private calculatePositionForDegreeSymbolTimeoutId: ReturnType<typeof setTimeout>;

  differentValues = {
    areDifferentValuesForAngle: false,
    areDifferentValuesForPointText: false,
    areDifferentValuesForRadius: false,
    areDifferentValuesForLinePattern: false,
    areDifferentValuesForStrokeWidth: false,
  };
  updateAnnotationStyleForm: FormGroup<{
    radius: FormControl<number>;
    angle: FormControl<number>;
    pointText: FormControl<string>;
    linePattern: FormControl<LinePatternType>;
    strokeWidth: FormControl<number>;
    transparency: FormControl<number>;
    fontFamily: FormControl<string>;
    fontSize: FormControl<string>;
    fontWeight: FormControl<string>;
  }>;
  selectedAnnotationIds: string[];
  groupId: string;
  selectedAnnotation: Annotation = null;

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

  private readonly groupTypesWithAngle: AnnotationGroupType[] = [
    AnnotationGroupType.manualCountTakeoff,
    AnnotationGroupType.autoCountTakeoff,
  ];

  private readonly groupTypesWithRadius: AnnotationGroupType[] = [
    AnnotationGroupType.manualCountTakeoff,
    AnnotationGroupType.autoCountTakeoff,
    AnnotationGroupType.lengthTakeoff,
    AnnotationGroupType.arrow,
    AnnotationGroupType.pathway,
  ];

  private readonly groupTypesWithPointText: AnnotationGroupType[] = [
    AnnotationGroupType.manualCountTakeoff,
    AnnotationGroupType.autoCountTakeoff,
    AnnotationGroupType.lengthTakeoff,
  ];

  private readonly groupTypesWithLinePattern: AnnotationGroupType[] = [
    AnnotationGroupType.areaTakeoff,
    AnnotationGroupType.avoidanceArea,

    AnnotationGroupType.polygon,
    AnnotationGroupType.polygonWorkspace,
    AnnotationGroupType.rectangle,
    AnnotationGroupType.rectangularWorkspace,
  ];

  private readonly groupTypesWithStrokeWidth: (AnnotationGroupType | MiscFabricGroupType)[] = [
    AnnotationGroupType.areaTakeoff,
    AnnotationGroupType.arrow,
    AnnotationGroupType.autoCountTakeoff,
    AnnotationGroupType.avoidanceArea,
    AnnotationGroupType.circle,
    AnnotationGroupType.freehandHighlighter,
    AnnotationGroupType.lengthTakeoff,
    AnnotationGroupType.lineHighlighter,
    AnnotationGroupType.manualCountTakeoff,
    AnnotationGroupType.pathway,
    AnnotationGroupType.pen,
    AnnotationGroupType.polygon,
    AnnotationGroupType.polygonWorkspace,
    AnnotationGroupType.rectangle,
    AnnotationGroupType.rectangularWorkspace,
    MiscFabricGroupType.polygonCircle,
  ];

  defaultPointTextColor = DEFAULT_POINT_TEXT_COLOR;
  defaultPointTextBackground = DEFAULT_POINT_TEXT_BACKGROUND;

  readonly selectedAnnotations$ = combineLatest([
    this.annotationsFacade.selectedAnnotationGroup$,
    this.annotationsFacade.selectedAnnotationIds$,
  ]).pipe(
    map(([selectedAnnotationGroup, initialSelectedAnnotationIds]) => {
      const { selectedAnnotations, selectedAnnotationIds } = this.selectedAnnotationsHelper.getSelectedAnnotations(
        selectedAnnotationGroup,
        initialSelectedAnnotationIds
      );
      this.selectedAnnotationIds = selectedAnnotationIds;

      return selectedAnnotations;
    })
  );

  degreeSymbolStyle: { left: string; hidden: boolean } = { left: '0px', hidden: true };

  get formControls(): { [key: string]: AbstractControl } {
    return this.updateAnnotationStyleForm.controls;
  }

  canApplyPointAngle$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return this.groupTypesWithAngle.includes(annotationGroupType);
    })
  );

  canApplyPointStyle$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        [
          AnnotationGroupType.manualCountTakeoff,
          AnnotationGroupType.autoCountTakeoff,
          AnnotationGroupType.lengthTakeoff,
          AnnotationGroupType.arrow,
        ].includes(annotationGroupType) &&
        selectedAnnotations.some((annotation) => annotation.type === AnnotationType.circle)
      );
    })
  );

  canApplyPointSize$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        this.groupTypesWithRadius.includes(annotationGroupType) &&
        selectedAnnotations.some((annotation) => annotation.type === AnnotationType.circle)
      );
    })
  );

  canApplyPointLabel$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        this.groupTypesWithPointText.includes(annotationGroupType) &&
        selectedAnnotations.some((annotation) => annotation.type === AnnotationType.circle)
      );
    })
  );

  canApplyLinePattern$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return this.groupTypesWithLinePattern
        .concat([AnnotationGroupType.lengthTakeoff, AnnotationGroupType.arrow, AnnotationGroupType.dimension])
        .includes(groupType);
    })
  );

  canApplyFontFamily$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [AnnotationGroupType.note].includes(groupType);
    })
  );

  canApplyFontSize$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [AnnotationGroupType.note].includes(groupType);
    })
  );

  canApplyFontWeight$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [AnnotationGroupType.note].includes(groupType);
    })
  );

  canApplyStrokeWidth$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        this.groupTypesWithStrokeWidth.includes(annotationGroupType) ||
        (AnnotationGroupType.dimension === annotationGroupType &&
          selectedAnnotations.some((annotation) => annotation.type === AnnotationType.line))
      );
    })
  );

  canApplyTransparency$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [
        AnnotationGroupType.polygonWorkspace,
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.areaTakeoff,
        MiscFabricGroupType.polygonCircle,
        AnnotationGroupType.polygon,
        AnnotationGroupType.avoidanceArea,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.circle,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
        AnnotationGroupType.freehandHighlighter,
        AnnotationGroupType.lineHighlighter,
        AnnotationGroupType.pen,
        AnnotationGroupType.note,
        AnnotationGroupType.pathway,
      ].includes(groupType);
    })
  );

  getWidthLabel$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidth');

      if ([AnnotationGroupType.freehandHighlighter, AnnotationGroupType.lineHighlighter].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterWidth');
      }

      return label;
    })
  );

  getStrokeWidthRequiredMessage$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidthRequired');

      if ([AnnotationGroupType.freehandHighlighter, AnnotationGroupType.lineHighlighter].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterWidthRequired');
      }

      return label;
    })
  );

  getStrokeWidthValidationMessage$ = this.annotationsFacade.annotationGroupType$.pipe(
    takeUntil(this.unsubscribe$),
    map((groupType) => {
      let label = this.transLoco.translate('stylesFeature.style.strokeWidthValidation');

      if ([AnnotationGroupType.freehandHighlighter, AnnotationGroupType.lineHighlighter].includes(groupType)) {
        label = this.transLoco.translate('stylesFeature.style.highlighterValidation');
      }

      return label;
    })
  );

  linePatterns: LinePattern[];

  private readonly angleFilter = (annotation: Annotation): boolean => {
    return (
      'angle' in annotation &&
      this.groupTypesWithAngle.includes(annotation.groupType) &&
      annotation.type === AnnotationType.circle
    );
  };

  private readonly radiusFilter = (annotation: Annotation): boolean => {
    return (
      'radius' in annotation &&
      this.groupTypesWithRadius.includes(annotation.groupType) &&
      annotation.type === AnnotationType.circle
    );
  };

  private readonly pointTextFilter = (annotation: Annotation): boolean => {
    return (
      'pointText' in annotation &&
      this.groupTypesWithPointText.includes(annotation.groupType) &&
      annotation.type === AnnotationType.circle
    );
  };

  private readonly linePatternFilter = (annotation: Annotation): boolean => {
    return (
      'baseStrokeDashArray' in annotation &&
      (this.groupTypesWithLinePattern.includes(annotation.groupType) ||
        ([AnnotationGroupType.lengthTakeoff, AnnotationGroupType.dimension].includes(annotation.groupType) &&
          annotation.type === AnnotationType.line) ||
        (AnnotationGroupType.arrow === annotation.groupType &&
          [AnnotationType.line, AnnotationType.triangle].includes(annotation.type)))
    );
  };

  private readonly strokeWidthFilter = (annotation: Annotation): boolean => {
    return (
      'strokeWidth' in annotation &&
      (this.groupTypesWithStrokeWidth.includes(annotation.groupType) ||
        (AnnotationGroupType.dimension === annotation.groupType && annotation.type === AnnotationType.line))
    );
  };

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private selectedAnnotationsHelper: SelectedAnnotationsHelper,
    private transLoco: TranslocoService,
    private linePatternsOptions: LinePatternProvider
  ) {
    this.linePatterns = this.linePatternsOptions.getLinePatterns('stylesFeature');

    this.updateAnnotationStyleForm = new FormGroup({
      radius: new FormControl({ value: 0, disabled: false }, [
        Validators.required,
        Validators.min(1),
        Validators.max(200),
      ]),
      angle: new FormControl({ value: 0, disabled: false }, [
        Validators.required,
        Validators.min(0),
        Validators.max(359),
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
  }

  ngAfterViewInit() {
    this.selectedAnnotations$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedAnnotations) => {
      if (selectedAnnotations && selectedAnnotations.length > 0) {
        this.differentValues = this.getDifferentValues(selectedAnnotations);

        this.calculatePositionForDegreeSymbol(!this.differentValues.areDifferentValuesForAngle);

        this.selectedAnnotation = selectedAnnotations[0];
        this.groupId = this.selectedAnnotation.groupId;

        if (this.selectedAnnotation) {
          //reset the form to clear the previous values -- see the bug HON-21887
          this.updateAnnotationStyleForm.reset(
            {
              radius: !this.differentValues.areDifferentValuesForRadius
                ? (selectedAnnotations.filter(this.radiusFilter)[0] as any)?.radius
                : null,
              angle: !this.differentValues.areDifferentValuesForAngle
                ? (selectedAnnotations.filter(this.angleFilter)[0] as any)?.angle
                : null,
              pointText: !this.differentValues.areDifferentValuesForPointText
                ? (selectedAnnotations.filter(this.pointTextFilter)[0] as any)?.pointText
                : null,
              linePattern: !this.differentValues.areDifferentValuesForLinePattern
                ? LinePatternProvider.getLinePatternTypeFromStrokeDashArray(
                    this.getBaseStrokeDashArrayFromAnnotations(selectedAnnotations)
                  )
                : null,
              strokeWidth: !this.differentValues.areDifferentValuesForStrokeWidth
                ? (selectedAnnotations.filter(this.strokeWidthFilter)[0] as any)?.strokeWidth
                : null,
              transparency: this.opacityToTransparency(this.selectedAnnotation.opacity),
              fontFamily: 'fontFamily' in this.selectedAnnotation ? this.selectedAnnotation.fontFamily : null,
              fontSize: 'fontSize' in this.selectedAnnotation ? String(this.selectedAnnotation.fontSize) : null,
              fontWeight: 'fontWeight' in this.selectedAnnotation ? this.selectedAnnotation.fontWeight : null,
            },
            { emitEvent: false }
          );
        }
      }
    });

    this.updateAnnotationStyleForm.valueChanges
      .pipe(
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$),
        filter(() => {
          const allControls = Object.values(this.updateAnnotationStyleForm.controls);
          const areInvalidControls = allControls.some((c) => c.dirty && c.invalid);

          return !areInvalidControls;
        }),
        map((values) => {
          const valuesClone = { ...values };

          Object.keys(values).forEach((key) => {
            const formControl = this.updateAnnotationStyleForm.get(key);

            if (!formControl.dirty) {
              delete valuesClone[key];
            }
          });

          return valuesClone;
        }),
        map((values) => {
          Object.keys(values).forEach((key: string) => {
            if (values[key] === null || values[key] === undefined) {
              delete values[key];
            }
          });

          const linePattern =
            values.linePattern > -1
              ? LinePatternProvider.getLinePatternFromLinePatternType(values.linePattern)
              : undefined;

          const propsToUpdate: Partial<AnnotationPropertiesToUpdate> = {
            ...values,
            baseStrokeDashArray: linePattern?.strokeDashArray,
          };

          if (!linePattern) {
            delete propsToUpdate.baseStrokeDashArray;
          }

          if (values.transparency > -1) {
            propsToUpdate.opacity =
              values.transparency <= 100 && values.transparency >= 0 ? (100 - values.transparency) / 100 : 1;

            delete propsToUpdate['transparency'];
          }

          return propsToUpdate;
        }),
        filter((values) => {
          // because the form is reset when the selected annotation changes, we need to check if there are any values to update
          return Object.keys(values).length > 0;
        }),
        map((values) => {
          const props: AnnotationPropertiesToUpdate = {
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            ...values,
          };
          return props;
        })
      )
      .subscribe((props) => {
        this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId, (group) =>
          this.annotationsFacade.updateHelper.updateGroup_setProperties(group, props)
        );
      });
  }

  private getDifferentValues(selectedAnnotations: Annotation[]): {
    areDifferentValuesForAngle: boolean;
    areDifferentValuesForPointText: boolean;
    areDifferentValuesForRadius: boolean;
    areDifferentValuesForLinePattern: boolean;
    areDifferentValuesForStrokeWidth: boolean;
  } {
    return {
      areDifferentValuesForAngle: this.areDifferentValueForProperty(
        selectedAnnotations.filter(this.angleFilter),
        'angle'
      ),
      areDifferentValuesForPointText: this.areDifferentValueForProperty(
        selectedAnnotations.filter(this.pointTextFilter),
        'pointText'
      ),
      areDifferentValuesForRadius: this.areDifferentValueForProperty(
        selectedAnnotations.filter(this.radiusFilter),
        'radius'
      ),
      areDifferentValuesForLinePattern: this.areDifferentValueForProperty(
        selectedAnnotations.filter(this.linePatternFilter),
        'baseStrokeDashArray'
      ),
      areDifferentValuesForStrokeWidth: this.areDifferentValueForProperty(
        selectedAnnotations.filter(this.strokeWidthFilter),
        'strokeWidth'
      ),
    };
  }

  private areDifferentValueForProperty(selectedAnnotations: Annotation[], path: string): boolean {
    if (!(selectedAnnotations.length > 1)) {
      return false;
    }

    const keys = path.split('.');

    const firstValue = this.getDeepValueByKeys(selectedAnnotations[0], keys);

    return selectedAnnotations.some((annotation) => {
      const value = this.getDeepValueByKeys(annotation, keys);
      if (Array.isArray(firstValue) && Array.isArray(value)) {
        return firstValue.length !== value.length || firstValue.some((v, i) => v !== value[i]);
      }
      return value !== firstValue;
    });
  }

  private getDeepValueByKeys(annotation: Annotation, keys: string[]): any {
    return keys.reduce((acc, key) => {
      return acc && key in acc ? acc[key] : undefined;
    }, annotation);
  }

  private getBaseStrokeDashArrayFromAnnotations(annotations: Annotation[]): number[] {
    const annotationsWithBaseStrokeDashArray = annotations.filter(this.linePatternFilter);

    if (annotationsWithBaseStrokeDashArray.length > 0) {
      return (annotationsWithBaseStrokeDashArray[0] as any).baseStrokeDashArray;
    }

    return null;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onPointStyleChanged(value: { circleStyle: CircleStyle; symbolPointId: string }) {
    this.annotationsFacade.scheduleAnnotationGroupUpdate(this.groupId, (group) =>
      this.annotationsFacade.updateHelper.updateGroup_setProperties(group, {
        selectedAnnotationIds: this.selectedAnnotationIds,
        circleStyle: value.circleStyle,
        symbolPointId: value.symbolPointId,
      })
    );
  }

  onAngleInputChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.calculatePositionForDegreeSymbol(inputElement.value !== '');
  }

  private opacityToTransparency(opacity: number) {
    return opacity < 1 && opacity >= 0 ? +((1 - opacity) * 100).toFixed(0) : 0;
  }

  private calculatePositionForDegreeSymbol(show: boolean) {
    clearTimeout(this.calculatePositionForDegreeSymbolTimeoutId);

    // we need to wait for the next tick to calculate the correct position of the degree symbol
    this.calculatePositionForDegreeSymbolTimeoutId = setTimeout(() => {
      if (!this.angleInputCtrl?.nativeElement) {
        return;
      }

      if (show) {
        this.degreeSymbolStyle.hidden = false;

        const distanceBetweenChars = 1;
        const computedStyle = window.getComputedStyle(this.angleInputCtrl.nativeElement);

        this.degreeSymbolStyle.left =
          this.convertTextToPixelsFromElement(this.angleInputCtrl.nativeElement) +
          parseInt(computedStyle.paddingLeft.replace('px', '')) +
          distanceBetweenChars +
          'px';
      } else {
        this.degreeSymbolStyle.hidden = true;
      }
    });
  }

  private convertTextToPixelsFromElement(htmlElement: HTMLInputElement) {
    const computedStyle = window.getComputedStyle(htmlElement);

    return this.convertTextToPixels(
      htmlElement.value,
      computedStyle.fontSize || '16px',
      computedStyle.fontFamily || 'Arial'
    );
  }

  private convertTextToPixels(text: string, fontSize: string, fontFamily: string): number {
    const element = document.createElement('span');
    element.style.visibility = 'hidden';
    element.style.position = 'absolute';
    element.style.fontSize = fontSize;
    element.style.fontFamily = fontFamily;
    element.innerHTML = text;
    document.body.appendChild(element);
    const pixels = element.offsetWidth;
    document.body.removeChild(element);

    return pixels;
  }
}
