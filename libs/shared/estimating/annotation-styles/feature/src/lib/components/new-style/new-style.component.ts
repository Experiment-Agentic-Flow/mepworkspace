import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { linePatternMap } from '@hcworkspace/shared/canvas-framework/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { CIRCLE_STYLES, LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-new-style',
  templateUrl: './new-style.component.html',
  styleUrls: ['./new-style.component.scss'],
})
export class NewStyleComponent implements OnInit {
  @Input() style: Style;
  @Input() isDuplicateStyle = false;

  createStyleForm: FormGroup;
  submitted = false;
  styles$: Observable<Style[]>;
  transparencyValue = 0;
  presetColors = [
    '#000',
    '#434343',
    '#666',
    '#999',
    '#b7b7b7',
    '#ccc',
    '#d9d9d9',
    '#efefef',
    '#f3f3f3',
    '#fff',
    '#980000',
    '#f00',
    '#f90',
    '#ff0',
    '#0f0',
    '#0ff',
    '#4a86e8',
    '#00f',
    '#90f',
    '#f0f',
  ];

  linePatterns = [
    { label: this.transLoco.translate('stylesFeature.style.solid'), name: LinePatternType.Solid },
    { label: this.transLoco.translate('stylesFeature.style.dashed'), name: LinePatternType.Dashed },
    { label: this.transLoco.translate('stylesFeature.style.dotted'), name: LinePatternType.Dotted },
    { label: this.transLoco.translate('stylesFeature.style.dashDot'), name: LinePatternType.DashDot },
  ];
  defaultPointStyles = [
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

  selectedSymbolPoints: any;

  pointStyles$: Observable<any>;
  allPointStyles;

  private layerIdForNewStyle: string;
  private layerNameForNewStyle: string = '';

  constructor(
    public formBuilder: FormBuilder,
    private transLoco: TranslocoService,
    private stylesFacade: StylesFacade,
    private symbolPointsFacade: SymbolPointsFacade
  ) {
    //Join the default points styles with the selected symbol points, used on the template as the data source.
    this.pointStyles$ = symbolPointsFacade.selectedSymbolPoints$.pipe(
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
    );

    this.pointStyles$.subscribe((x) => {
      this.allPointStyles = x;
    });

    this.stylesFacade.layerIdForNewStyle$.subscribe((layerId) => {
      this.layerIdForNewStyle = layerId;
    });

    this.stylesFacade.layerNameForNewStyle$.subscribe((layerName) => {
      this.layerNameForNewStyle = layerName;
    });
  }

  ngOnInit(): void {
    const pointStyle = this.allPointStyles.find(
      (ps) => ps.pointStyle === this.style?.pointStyle && ps.symbolPointId === (this.style?.symbolPointId || null)
    );

    this.createStyleForm = this.formBuilder.group({
      name: [this.style?.name ?? this.layerNameForNewStyle, Validators.required],
      pointStyle: [pointStyle, Validators.required],
      symbolPointId: [],
      linePattern: [this.style?.linePattern ?? null, [Validators.required]],
      pointSize: [this.style?.pointSize ?? 10, [Validators.required, Validators.min(1), Validators.max(200)]],
      strokeWidth: [this.style?.strokeWidth ?? 7, [Validators.required, Validators.min(1), Validators.max(50)]],
      pointText: [this.style?.pointText ?? ''],
      highlighterWidth: [
        this.style?.highlighterWidth ?? 20,
        [Validators.required, Validators.min(1), Validators.max(50)],
      ],
      transparency: [this.style?.transparency ?? 0, [Validators.required, Validators.min(0), Validators.max(80)]],
      lineColor: [this.style?.lineColor ?? '#002D5B', Validators.required],
      highlighterColor: [this.style?.highlighterColor ?? '#FFD200'],
      pointColor: [this.style?.pointColor ?? '#002D5B'],
      fillColor: [this.style?.fillColor ?? '#009AD9'],
    });

    this.transparencyValue = this.style?.transparency ?? 0;
    this.styles$ = this.stylesFacade.styles$;
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.createStyleForm.controls;
  }

  onClose() {
    this.submitted = false;
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  onCreateOrEditStyle() {
    this.submitted = true;
    if (this.createStyleForm.invalid) {
      return;
    }
    //form.pointStyle is an object of {label, pointStyle, symbolPointId}
    if (!this.style) {
      const createdStyle: Style = this.parseFormData(null, this.createStyleForm);

      if (this.layerIdForNewStyle) {
        this.stylesFacade.createStyleForNewLayer(createdStyle, this.layerIdForNewStyle, this.layerNameForNewStyle);
      } else {
        this.stylesFacade.createStyle(createdStyle);
      }
    } else {
      const editStyle: Style = this.parseFormData(this.style.id, this.createStyleForm);

      if (this.isDuplicateStyle) {
        this.stylesFacade.createStyle(editStyle);
      } else {
        this.stylesFacade.editStyle(editStyle);
      }
    }
  }

  parseFormData(id, { value: form }) {
    const style: Style = {
      ...form,
      id,
      pointStyle: form.pointStyle.pointStyle,
      symbolPointId: form.pointStyle.symbolPointId,
    };
    return style;
  }

  onTransparencyChange(e) {
    this.transparencyValue = e.target.value;
  }

  get circleStyle() {
    //form.pointStyle is an object of {label, pointStyle, symbolPointId}
    return this.createStyleForm.get('pointStyle').value?.pointStyle;
  }
  get symbolPointId() {
    //form.pointStyle is an object of {label, pointStyle, symbolPointId}
    return this.createStyleForm.get('pointStyle').value?.symbolPointId;
  }
  get fill() {
    return this.createStyleForm.get('fillColor').value;
  }
  get vertexStroke() {
    return this.createStyleForm.get('pointColor').value;
  }
  get strokeWidth() {
    return this.createStyleForm.get('strokeWidth').value;
  }
  get radius() {
    return this.createStyleForm.get('pointSize').value;
  }
  get linePattern() {
    return linePatternMap[this.createStyleForm.get('linePattern').value];
  }
}
