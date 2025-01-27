import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AnnotationType,
  DEFAULT_POINT_TEXT_BACKGROUND,
  DEFAULT_POINT_TEXT_COLOR,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinePattern, LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-annotation-style-inputs',
  templateUrl: './annotation-style-inputs.component.html',
  styleUrls: ['./annotation-style-inputs.component.scss'],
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

  defaultPointTextColor = DEFAULT_POINT_TEXT_COLOR;
  defaultPointTextBackground = DEFAULT_POINT_TEXT_BACKGROUND;

  selectedAnnotations$ = combineLatest([
    this.annotationsFacade.selectedAnnotationGroup$,
    this.annotationsFacade.selectedAnnotationIds$,
  ]).pipe(
    map(([selectedAnnotationGroup, initialSelectedAnnotationIds]) => {
      const { selectedAnnotations, selectedAnnotationIds } = this.getSelectedAnnotations(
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
      return [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].includes(
        annotationGroupType
      );
    })
  );

  canApplyPointSize$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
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
        ].includes(annotationGroupType) && selectedAnnotations[0]?.type === AnnotationType.circle
      );
    })
  );

  canApplyPointLabel$ = combineLatest([this.annotationsFacade.annotationGroupType$, this.selectedAnnotations$]).pipe(
    filter(([annotationGroupType, selectedAnnotations]) => {
      return Boolean(selectedAnnotations);
    }),
    map(([annotationGroupType, selectedAnnotations]) => {
      return (
        [
          AnnotationGroupType.manualCountTakeoff,
          AnnotationGroupType.autoCountTakeoff,
          AnnotationGroupType.lengthTakeoff,
        ].includes(annotationGroupType) && selectedAnnotations[0]?.type === AnnotationType.circle
      );
    })
  );

  // Line pattern only applies on
  canApplyLinePattern$ = this.annotationsFacade.annotationGroupType$.pipe(
    map((groupType) => {
      return [
        AnnotationGroupType.rectangularWorkspace,
        AnnotationGroupType.polygonWorkspace,
        AnnotationGroupType.areaTakeoff,
        AnnotationGroupType.polygon,
        AnnotationGroupType.rectangle,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
        AnnotationGroupType.dimension,
      ].includes(groupType);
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
        [
          AnnotationGroupType.polygonWorkspace,
          AnnotationGroupType.rectangularWorkspace,
          AnnotationGroupType.areaTakeoff,
          MiscFabricGroupType.polygonCircle,
          AnnotationGroupType.polygon,
          AnnotationGroupType.rectangle,
          AnnotationGroupType.circle,
          AnnotationGroupType.manualCountTakeoff,
          AnnotationGroupType.autoCountTakeoff,
          AnnotationGroupType.lengthTakeoff,
          AnnotationGroupType.arrow,
          AnnotationGroupType.freehandHighlighter,
          AnnotationGroupType.lineHighlighter,
        ].includes(annotationGroupType) ||
        (AnnotationGroupType.dimension === annotationGroupType && selectedAnnotations[0]?.type === AnnotationType.line)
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
        AnnotationGroupType.rectangle,
        AnnotationGroupType.circle,
        AnnotationGroupType.manualCountTakeoff,
        AnnotationGroupType.autoCountTakeoff,
        AnnotationGroupType.lengthTakeoff,
        AnnotationGroupType.arrow,
        AnnotationGroupType.freehandHighlighter,
        AnnotationGroupType.lineHighlighter,
        AnnotationGroupType.note,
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

  constructor(
    private annotationsFacade: AnnotationsFacade,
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
          this.updateAnnotationStyleForm.reset({}, { emitEvent: false });

          this.updateAnnotationStyleForm.setValue(
            {
              radius:
                'radius' in this.selectedAnnotation && !this.differentValues.areDifferentValuesForRadius
                  ? this.selectedAnnotation.radius
                  : null,
              angle:
                'angle' in this.selectedAnnotation && !this.differentValues.areDifferentValuesForAngle
                  ? this.selectedAnnotation.angle
                  : null,
              pointText:
                'pointText' in this.selectedAnnotation && !this.differentValues.areDifferentValuesForPointText
                  ? this.selectedAnnotation.pointText
                  : null,
              linePattern:
                'baseStrokeDashArray' in this.selectedAnnotation &&
                !this.differentValues.areDifferentValuesForLinePattern
                  ? LinePatternProvider.getLinePatternTypeFromStrokeDashArray(
                      this.selectedAnnotation.baseStrokeDashArray
                    )
                  : null,
              strokeWidth: !this.differentValues.areDifferentValuesForStrokeWidth
                ? this.selectedAnnotation.strokeWidth
                : null,
              transparency: this.opacityToTransparency(this.selectedAnnotation.opacity),
              fontFamily: 'fontFamily' in this.selectedAnnotation ? this.selectedAnnotation.fontFamily : null,
              fontSize: 'fontSize' in this.selectedAnnotation ? this.selectedAnnotation.fontSize : null,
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
        debounceTime(1000),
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
            linePattern,
            baseStrokeDashArray: linePattern?.strokeDashArray,
          };

          if (!linePattern) {
            delete propsToUpdate.linePattern;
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
            groupId: this.groupId,
            selectedAnnotationIds: [...this.selectedAnnotationIds],
            ...values,
          };
          return props;
        })
      )
      .subscribe((props) => {
        this.annotationsFacade.updateAnnotationProperties(props);
      });
  }

  private getSelectedAnnotations(
    selectedAnnotationGroup: AnnotationGroup,
    selectedAnnotationIds: string[]
  ): {
    selectedAnnotations: Annotation[];
    selectedAnnotationIds: string[];
  } {
    let selectedAnnotations = selectedAnnotationGroup?.annotations.filter((a) => selectedAnnotationIds.includes(a.id));
    let newSelectedAnnotationIds = [...selectedAnnotationIds];

    if (selectedAnnotationGroup && selectedAnnotations.length > 0) {
      if (
        selectedAnnotations[0]?.type === AnnotationType.circle &&
        selectedAnnotations[0]?.groupType === AnnotationGroupType.lineHighlighter
      ) {
        const lineIds = selectedAnnotations
          .map((x) => 'connectionIds' in x && x.connectionIds.find((connection) => connection.attach === 'start'))
          .map((connection) => connection?.lineId)
          .filter((lineId) => lineId);

        if (lineIds) {
          newSelectedAnnotationIds = lineIds;
          selectedAnnotations = selectedAnnotationGroup.annotations.filter((annotation) =>
            lineIds.includes(annotation.id)
          );
        }
      }
    }

    return { selectedAnnotations, selectedAnnotationIds: newSelectedAnnotationIds };
  }

  private getDifferentValues(selectedAnnotations: Annotation[]): {
    areDifferentValuesForAngle: boolean;
    areDifferentValuesForPointText: boolean;
    areDifferentValuesForRadius: boolean;
    areDifferentValuesForLinePattern: boolean;
    areDifferentValuesForStrokeWidth: boolean;
  } {
    return {
      areDifferentValuesForAngle: this.areDifferentValueForProperty(selectedAnnotations, 'angle'),
      areDifferentValuesForPointText: this.areDifferentValueForProperty(selectedAnnotations, 'pointText'),
      areDifferentValuesForRadius: this.areDifferentValueForProperty(selectedAnnotations, 'radius'),
      areDifferentValuesForLinePattern: this.areDifferentValueForProperty(selectedAnnotations, 'linePattern.name'),
      areDifferentValuesForStrokeWidth: this.areDifferentValueForProperty(selectedAnnotations, 'strokeWidth'),
    };
  }

  private areDifferentValueForProperty(selectedAnnotations: Annotation[], path: string): boolean {
    const keys = path.split('.');

    return selectedAnnotations.some(
      (annotation) =>
        this.getDeepValueByKeys(annotation, keys) !== this.getDeepValueByKeys(selectedAnnotations[0], keys)
    );
  }

  private getDeepValueByKeys(annotation: Annotation, keys: string[]): any {
    return keys.reduce((acc, key) => {
      return acc && key in acc ? acc[key] : undefined;
    }, annotation);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onPointStyleChanged(value: { circleStyle: string; symbolPointId: string }) {
    this.annotationsFacade.updateAnnotationProperties({
      groupId: this.groupId,
      selectedAnnotationIds: this.selectedAnnotationIds,
      circleStyle: value.circleStyle,
      symbolPointId: value.symbolPointId,
    });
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
