import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { LinePatternType, PointStyleType, Style } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-new-style',
  templateUrl: './new-style.component.html',
  styleUrls: ['./new-style.component.scss'],
})
export class NewStyleComponent implements OnInit {
  createStyleForm: FormGroup;
  submitted = false;
  transparencyValue = 0;

  linePatterns = [
    { label: this.transLoco.translate('stylesFeature.style.solid'), name: LinePatternType.Solid },
    { label: this.transLoco.translate('stylesFeature.style.dashed'), name: LinePatternType.Dashed },
    { label: this.transLoco.translate('stylesFeature.style.dotted'), name: LinePatternType.Dotted },
    { label: this.transLoco.translate('stylesFeature.style.dashDot'), name: LinePatternType.DashDot },
  ];
  pointStyles = [
    { label: this.transLoco.translate('stylesFeature.style.circle'), name: PointStyleType.Circle },
    { label: this.transLoco.translate('stylesFeature.style.circleOutline'), name: PointStyleType.CircleOutline },
    { label: this.transLoco.translate('stylesFeature.style.cross'), name: PointStyleType.Cross },
    { label: this.transLoco.translate('stylesFeature.style.diagonalCross'), name: PointStyleType.DiagonalCross },
    { label: this.transLoco.translate('stylesFeature.style.square'), name: PointStyleType.Square },
    { label: this.transLoco.translate('stylesFeature.style.squareOutline'), name: PointStyleType.SquareOutline },
    { label: this.transLoco.translate('stylesFeature.style.triangle'), name: PointStyleType.Triangle },
    { label: this.transLoco.translate('stylesFeature.style.triangleOutline'), name: PointStyleType.TriangleOutline },
  ];

  @Output() createStyleSaved: EventEmitter<Style> = new EventEmitter();
  @Output() createStyleCanceled: EventEmitter<any> = new EventEmitter();

  constructor(public formBuilder: FormBuilder, private transLoco: TranslocoService, private stylesFacade: StylesFacade) {}

  ngOnInit(): void {
    this.createStyleForm = this.formBuilder.group({
      name: ['', Validators.required],
      pointStyle: [null, Validators.required],
      linePattern: [null, [Validators.required]],
      pointSize: [10, [Validators.required, Validators.min(1), Validators.max(200)]],
      strokeWidth: [7, [Validators.required, Validators.min(1), Validators.max(50)]],
      pointText: [''],
      highlighterWidth: [20, [Validators.required, Validators.min(1), Validators.max(50)]],
      transparency: [0, [Validators.required, Validators.min(0), Validators.max(80)]],
      pointColor: ['', Validators.required],
      fillColor: ['', Validators.required],
      lineColor: ['', Validators.required],
      highlighterColor: ['', Validators.required]
    });
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.createStyleForm.controls;
  }

  onClose() {
    this.submitted = false;
    this.createStyleCanceled.emit();
  }

  onCreateStyle() {
    this.submitted = true;
    if (this.createStyleForm.invalid) {
      return;
    }

    const createdStyle: Style = {
      id: null,
      ...this.createStyleForm.value
    };
    this.stylesFacade.createStyle(createdStyle);
  }

  onTransparencyChange(e) {
    this.transparencyValue = e.target.value;
  }
}
