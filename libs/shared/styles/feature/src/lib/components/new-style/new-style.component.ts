import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { LinePatternType, CIRCLE_STYLES, Style, linePatternMap } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-new-style',
  templateUrl: './new-style.component.html',
  styleUrls: ['./new-style.component.scss']
})
export class NewStyleComponent implements OnInit {
  @Input() style: Style;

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
  pointStyles = [
    { label: this.transLoco.translate('stylesFeature.style.circle'), name: CIRCLE_STYLES.circle, iconClass: 'fa fa-circle' },
    { label: this.transLoco.translate('stylesFeature.style.circleOutline'), name: CIRCLE_STYLES.circleOutline, iconClass: 'far fa-circle' },
    { label: this.transLoco.translate('stylesFeature.style.cross'), name: CIRCLE_STYLES.cross, iconClass: 'fa fa-plus' },
    { label: this.transLoco.translate('stylesFeature.style.diagonalCross'), name: CIRCLE_STYLES.crossDiagonal, iconClass: 'fa fa-times' },
    { label: this.transLoco.translate('stylesFeature.style.square'), name: CIRCLE_STYLES.square, iconClass: 'fa fa-square' },
    { label: this.transLoco.translate('stylesFeature.style.squareOutline'), name: CIRCLE_STYLES.squareOutline, iconClass: 'far fa-square' },
    { label: this.transLoco.translate('stylesFeature.style.triangle'), name: CIRCLE_STYLES.triangle, iconClass: 'fa fa-play fa-rotate-270' },
    { label: this.transLoco.translate('stylesFeature.style.triangleOutline'), name: CIRCLE_STYLES.triangleOutline, iconClass: 'ticons ticons-draw_triangle' }
  ];

  constructor(public formBuilder: FormBuilder, private transLoco: TranslocoService, private stylesFacade: StylesFacade) {}

  ngOnInit(): void {
    this.createStyleForm = this.formBuilder.group({
      name: [this.style?.name ?? '', [Validators.required, this.blankSpaceValidator]],
      pointStyle: [this.style?.pointStyle ?? null, Validators.required],
      linePattern: [this.style?.linePattern ?? null, [Validators.required]],
      pointSize: [this.style?.pointSize ?? 10, [Validators.required, Validators.min(1), Validators.max(200)]],
      strokeWidth: [this.style?.strokeWidth ?? 7, [Validators.required, Validators.min(1), Validators.max(50)]],
      pointText: [this.style?.pointText ?? ''],
      highlighterWidth: [this.style?.highlighterWidth ?? 20, [Validators.required, Validators.min(1), Validators.max(50)]],
      transparency: [this.style?.transparency ?? 0, [Validators.required, Validators.min(0), Validators.max(80)]],
      lineColor: [this.style?.lineColor ?? '#002D5B', Validators.required],
      highlighterColor: [this.style?.highlighterColor ?? '#FFD200'],
      pointColor: [this.style?.pointColor ?? '#002D5B'],
      fillColor: [this.style?.fillColor ?? '#009AD9']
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
    if (!this.style) {
      const createdStyle: Style = {
        id: null,
        ...this.createStyleForm.value
      };
      this.stylesFacade.createStyle(createdStyle);
    } else {
      const editStyle: Style = {
        id: this.style.id,
        ...this.createStyleForm.value
      };
      this.stylesFacade.editStyle(editStyle);
    }

  }

  onTransparencyChange(e) {
    this.transparencyValue = e.target.value;
  }

  blankSpaceValidator(control: AbstractControl) {
    const isBlankspace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isBlankspace ? { "required": true } : null;
  }

  get circleStyle() {
    return this.createStyleForm.get('pointStyle').value;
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
