import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import {
  LinePatternType,
  CIRCLE_STYLES,
  Style,
  IndustryType,
  StyleLevel,
} from '@hcworkspace/shared/estimating/annotation-styles/model';
import { linePatternMap } from '@hcworkspace/shared/canvas-framework/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import ArrayStore from 'devextreme/data/array_store';
import { scopeName } from '../../transloco.scope';
import { StateService } from '../../application-services/state.service';
import DataSource from 'devextreme/data/data_source';
import { baseZIndex } from 'devextreme/ui/overlay';

@Component({
  selector: 'mep-new-style',
  templateUrl: './new-style.component.html',
  styleUrls: ['./new-style.component.scss'],
})
export class NewStyleComponent implements OnInit {
  @Input() style: Style;
  @Input() styleLevel: StyleLevel;
  @Input() isDuplicateStyle = false;

  styleForm: FormGroup;
  submitted = false;
  companyStyles$: Observable<Style[]>;
  jobStyles$: Observable<Style[]>;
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
    { label: this.transloco.translate(`${scopeName}.style.solid`), name: LinePatternType.Solid },
    { label: this.transloco.translate(`${scopeName}.style.dashed`), name: LinePatternType.Dashed },
    { label: this.transloco.translate(`${scopeName}.style.dotted`), name: LinePatternType.Dotted },
    { label: this.transloco.translate(`${scopeName}.style.dashDot`), name: LinePatternType.DashDot },
  ];

  pointStyles$: Observable<any>;
  isIndustrySelectionEnabled$: Observable<boolean>;
  allPointStyles: any;
  industriesDataSource: any;

  private defaultPointStyles = [
    {
      label: this.transloco.translate(`${scopeName}.style.circle`),
      pointStyle: CIRCLE_STYLES.circle,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.circleOutline`),
      pointStyle: CIRCLE_STYLES.circleOutline,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.cross`),
      pointStyle: CIRCLE_STYLES.cross,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.diagonalCross`),
      pointStyle: CIRCLE_STYLES.crossDiagonal,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.square`),
      pointStyle: CIRCLE_STYLES.square,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.squareOutline`),
      pointStyle: CIRCLE_STYLES.squareOutline,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.triangle`),
      pointStyle: CIRCLE_STYLES.triangle,
      symbolPointId: null,
    },
    {
      label: this.transloco.translate(`${scopeName}.style.triangleOutline`),
      pointStyle: CIRCLE_STYLES.triangleOutline,
      symbolPointId: null,
    },
  ];
  private layerIdForNewStyle: string;
  private layerNameForNewStyle: string = '';
  private isIndustrySelectionEnabled: boolean;
  private estimateId: string;

  constructor(
    public formBuilder: FormBuilder,
    private transloco: TranslocoService,
    private stylesFacade: StylesFacade,
    private symbolPointsFacade: SymbolPointsFacade,
    private stateService: StateService
  ) {
    //Join the default points styles with the selected symbol points, used on the template as the data source.
    this.pointStyles$ = this.symbolPointsFacade.selectedSymbolPoints$.pipe(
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

    this.pointStyles$.subscribe((pointStyles) => {
      this.allPointStyles = pointStyles;
    });

    this.stylesFacade.layerIdForNewStyle$.subscribe((layerId) => {
      this.layerIdForNewStyle = layerId;
    });

    this.stylesFacade.layerNameForNewStyle$.subscribe((layerName) => {
      this.layerNameForNewStyle = layerName;
    });

    this.isIndustrySelectionEnabled$ = this.stateService.isIndustrySelectionEnabled$;
    this.isIndustrySelectionEnabled$.subscribe(
      (isIndustrySelectionEnabled) => (this.isIndustrySelectionEnabled = isIndustrySelectionEnabled)
    );

    this.stateService.estimateId$.subscribe((estimateId) => (this.estimateId = estimateId));
  }

  ngOnInit(): void {
    this.setupStyleForm();
  }

  setupStyleForm() {
    baseZIndex(1600);

    this.setupIndustriesDataSource();
    const pointStyle = this.allPointStyles.find(
      (ps) => ps.pointStyle === this.style?.pointStyle && ps.symbolPointId === (this.style?.symbolPointId || null)
    );

    this.styleForm = this.formBuilder.group({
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
      industries: [this.style?.industries ?? null, [this.industriesValidator.bind(this)]],
    });

    this.transparencyValue = this.style?.transparency ?? 0;
    this.companyStyles$ = this.stylesFacade.companyStyles$;
    this.jobStyles$ = this.stylesFacade.jobStyles$;
  }

  setupIndustriesDataSource() {
    this.industriesDataSource = new DataSource({
      store: new ArrayStore({
        data: this.getIndustriesData(),
        key: 'key',
      }),
    });
  }

  private getIndustriesData() {
    return [
      {
        key: IndustryType.Mechanical,
        value: this.transloco.translate(`${scopeName}.style.mechanical`),
      },
      {
        key: IndustryType.Electrical,
        value: this.transloco.translate(`${scopeName}.style.electrical`),
      },
      {
        key: IndustryType.HVAC,
        value: this.transloco.translate(`${scopeName}.style.hvac`),
      },
      {
        key: IndustryType.ICT,
        value: this.transloco.translate(`${scopeName}.style.ict`),
      },
    ];
  }

  industriesValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (isEmpty && this.isIndustrySelectionEnabled) {
      return { required: true };
    }

    return null;
  }

  onClose() {
    this.submitted = false;
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  onCreateStyle() {
    this.submitted = true;
    if (this.styleForm.invalid) {
      return;
    }

    const createdStyle: Style = this.parseFormData(null, this.jobId, this.styleForm);

    const isCreateCompanyStyle = this.isCreateStyleMode && !this.layerIdForNewStyle && !this.jobId;
    const isCreateCompanyStyleForNewLayer = this.isCreateStyleMode && this.layerIdForNewStyle && !this.jobId;

    const isCreateJobStyle = this.isCreateStyleMode && !this.layerIdForNewStyle && this.jobId;
    const isCreateJobStyleForNewLayer = this.isCreateStyleMode && this.layerIdForNewStyle && this.jobId;

    if (isCreateCompanyStyle) {
      this.stylesFacade.createCompanyStyle(createdStyle);
    } else if (isCreateJobStyle) {
      this.stylesFacade.createJobStyle(createdStyle);
    } else if (isCreateCompanyStyleForNewLayer) {
      this.stylesFacade.createCompanyStyleForNewLayer(createdStyle, this.layerIdForNewStyle, this.layerNameForNewStyle);
    } else if (isCreateJobStyleForNewLayer) {
      this.stylesFacade.createJobStyleForNewLayer(createdStyle, this.layerIdForNewStyle, this.layerNameForNewStyle);
    } else if (this.isDuplicateStyleMode) {
      const duplicatedStyle: Style = this.parseFormData(this.style.id, this.style.jobId, this.styleForm);
      this.isJobStyleLevel
        ? this.stylesFacade.createJobStyle(duplicatedStyle)
        : this.stylesFacade.createCompanyStyle(duplicatedStyle);
    } else {
      return;
    }
  }

  onEditStyle() {
    this.submitted = true;
    if (this.styleForm.invalid) {
      return;
    }

    const editedStyle: Style = this.parseFormData(this.style.id, this.style.jobId, this.styleForm);
    this.isJobStyleLevel
      ? this.stylesFacade.editJobStyle(editedStyle)
      : this.stylesFacade.editCompanyStyle(editedStyle);
  }

  parseFormData(id: string, jobId: string, { value: form }) {
    const style: Style = {
      ...form,
      id,
      jobId,
      pointStyle: form.pointStyle.pointStyle,
      symbolPointId: form.pointStyle.symbolPointId,
    };

    return style;
  }

  onTransparencyChange(e) {
    this.transparencyValue = e.target.value;
  }

  get shouldShowWarning() {
    return this.isEditStyleMode && this.isIndustrySelectionEnabled && this.styleLevel === StyleLevel.Company;
  }

  get isCreateStyleMode() {
    return !this.style && !this.isDuplicateStyle;
  }

  get isDuplicateStyleMode() {
    return !!this.style && this.isDuplicateStyle;
  }

  get isEditStyleMode() {
    return !!this.style && !this.isDuplicateStyle;
  }

  get jobId() {
    return this.isJobStyleLevel ? this.estimateId : null;
  }

  get isJobStyleLevel() {
    return this.styleLevel === StyleLevel.Job;
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.styleForm.controls;
  }

  get circleStyle() {
    //form.pointStyle is an object of {label, pointStyle, symbolPointId}
    return this.styleForm.get('pointStyle').value?.pointStyle;
  }
  get symbolPointId() {
    //form.pointStyle is an object of {label, pointStyle, symbolPointId}
    return this.styleForm.get('pointStyle').value?.symbolPointId;
  }
  get fill() {
    return this.styleForm.get('fillColor').value;
  }
  get vertexStroke() {
    return this.styleForm.get('pointColor').value;
  }
  get strokeWidth() {
    return this.styleForm.get('strokeWidth').value;
  }
  get radius() {
    return this.styleForm.get('pointSize').value;
  }
  get linePattern() {
    return linePatternMap[this.styleForm.get('linePattern').value];
  }
  get industries() {
    return this.styleForm.get('industries').value;
  }
}
