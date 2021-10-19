import { Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { LinePatternType, PointStyleType, Style } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-new-style',
  templateUrl: './new-style.component.html',
  styleUrls: ['./new-style.component.scss']
})
export class NewStyleComponent implements OnInit {
  @Input() isNewStyle: boolean;
  @Input() styleViewModel: Style;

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
    { label: this.transLoco.translate('stylesFeature.style.circle'), name: PointStyleType.Circle, iconClass: 'fa fa-circle' },
    { label: this.transLoco.translate('stylesFeature.style.circleOutline'), name: PointStyleType.CircleOutline, iconClass: 'far fa-circle' },
    { label: this.transLoco.translate('stylesFeature.style.cross'), name: PointStyleType.Cross, iconClass: 'fa fa-plus' },
    { label: this.transLoco.translate('stylesFeature.style.diagonalCross'), name: PointStyleType.DiagonalCross, iconClass: 'fa fa-times' },
    { label: this.transLoco.translate('stylesFeature.style.square'), name: PointStyleType.Square, iconClass: 'fa fa-square' },
    { label: this.transLoco.translate('stylesFeature.style.squareOutline'), name: PointStyleType.SquareOutline, iconClass: 'far fa-square' },
    { label: this.transLoco.translate('stylesFeature.style.triangle'), name: PointStyleType.Triangle, iconClass: 'fa fa-play fa-rotate-270' },
    { label: this.transLoco.translate('stylesFeature.style.triangleOutline'), name: PointStyleType.TriangleOutline, iconClass: 'ticons ticons-draw_triangle' }
  ];

  constructor(public formBuilder: FormBuilder, private transLoco: TranslocoService, private stylesFacade: StylesFacade) {}

  ngOnInit(): void {
    this.createStyleForm = this.formBuilder.group({
      name: [this.styleViewModel?.name ?? '', Validators.required],
      pointStyle: [this.styleViewModel?.pointStyle ?? null, Validators.required],
      linePattern: [this.styleViewModel?.linePattern ?? null, [Validators.required]],
      pointSize: [this.styleViewModel?.pointSize ?? 10, [Validators.required, Validators.min(1), Validators.max(200)]],
      strokeWidth: [this.styleViewModel?.strokeWidth ?? 7, [Validators.required, Validators.min(1), Validators.max(50)]],
      pointText: [this.styleViewModel?.pointText ?? ''],
      highlighterWidth: [this.styleViewModel?.highlighterWidth ?? 20, [Validators.required, Validators.min(1), Validators.max(50)]],
      transparency: [this.styleViewModel?.transparency ?? 0, [Validators.required, Validators.min(0), Validators.max(80)]],
      lineColor: [this.styleViewModel?.lineColor ?? '#002D5B', Validators.required],
      highlighterColor: [this.styleViewModel?.highlighterColor ?? '#FFD200'],
      pointColor: [this.styleViewModel?.pointColor ?? '#002D5B'],
      fillColor: [this.styleViewModel?.fillColor ?? '#009AD9']
    });
    this.transparencyValue = this.styleViewModel?.transparency ?? 0;
    this.styles$ = this.stylesFacade.styles$;
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.createStyleForm.controls;
  }

  onClose() {
    this.submitted = false;
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  onCreateStyle() {
    this.submitted = true;
    if (this.createStyleForm.invalid) {
      return;
    }
    if (this.isNewStyle) {
      const createdStyle: Style = {
        id: null,
        ...this.createStyleForm.value
      };
      this.stylesFacade.createStyle(createdStyle);
    } else {
      const editStyle: Style = {
        id: this.styleViewModel.id,
        ...this.createStyleForm.value
      };
      this.stylesFacade.editStyle(editStyle);
    }

  }

  onTransparencyChange(e) {
    this.transparencyValue = e.target.value;
  }
}
