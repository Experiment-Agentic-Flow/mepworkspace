import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SaveWorkspaceCallbackData } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-create-workspace-popup',
  templateUrl: './create-workspace-popup.component.html',
  styleUrls: ['./create-workspace-popup.component.scss'],
})
export class CreateWorkspacePopupComponent implements OnInit {
  @ViewChild('createWorkspaceNameInput') createWorkspaceNameInput: ElementRef;
  workspace: any;
  scales$: Observable<Scale[]>;
  scalesData$: Observable<Scale[]>;
  private saveCallback: () => void;
  private cancelCallback: () => void;

  isFormSubmitted: boolean;
  form: FormGroup;
  get label() {
    return this.form.get('label');
  }
  get detailScale() {
    return this.form.get('detailScale');
  }
  private readonly SKIP_STORAGE_KEY = 'skipCreateWorkspacePopup';
  get skip() {
    return this.form.get('skip');
  }

  constructor(
    private sessionStorage: SessionStorageService,
    translocoService: TranslocoService,
    scalesService: ScalesService,
    stateService: StateService
  ) {
    this.form = new FormGroup({
      label: new FormControl('', [Validators.required]),
      detailScale: new FormControl(null, [Validators.required]),
      skip: new FormControl(false),
    });

    const calibratedScale = {
      id: SCALE_TO_BE_CALIBRATED_ID,
      name: translocoService.translate('canvas.calibratedScaleName'),
    } as Scale;

    this.scales$ = scalesService.scales$.pipe(map((scales) => [...scales, calibratedScale]));

    stateService.isCurrentDrawingScaleIsometric$.pipe(takeUntilDestroyed()).subscribe((isIsometric) => {
      if (isIsometric) {
        this.detailScale.disable();
      } else {
        this.detailScale.enable();
      }
    });
  }

  ngOnInit(): void {
    this.reset();
  }

  display(data: SaveWorkspaceCallbackData) {
    this.workspace = data.workspace;
    this.label.setValue(this.workspace.label);
    this.setDetailScaleValue(this.workspace.detailScale);
    this.disableDetailScale(this.workspace.detailScale);

    this.saveCallback = data.saveCallback;
    this.cancelCallback = data.cancelCallback;

    const skip = this.sessionStorage.get<boolean>(this.SKIP_STORAGE_KEY);
    this.skip.setValue(skip);

    if (this.skip.value) {
      this.save();
    }
  }

  private setDetailScaleValue(detailScale: Scale) {
    const detailScaleId = detailScale?.id;
    if (!detailScaleId) {
      return;
    }

    this.scales$
      .pipe(
        take(1),
        map((scales) => scales.find((scale) => scale?.id === detailScaleId)),
        filter((scale) => Boolean(scale))
      )
      .subscribe((scale) => {
        this.detailScale.setValue(scale);
      });
  }

  onContentReady(e) {
    e.component.content().parentElement.style.overflow = 'visible';
  }

  save() {
    if (!this.workspace) {
      return;
    }

    this.label.setValue((this.label.value || '').trim());

    this.isFormSubmitted = true;
    if (this.form.invalid) {
      return;
    }

    this.workspace.set({
      label: this.label.value,
      detailScale: this.detailScale.value,
    });
    this.saveCallback();

    this.sessionStorage.set(this.SKIP_STORAGE_KEY, this.skip.value);
    this.reset();
  }

  cancel() {
    if (!this.cancelCallback) {
      return;
    }

    this.cancelCallback();

    this.reset();
  }

  private reset() {
    this.workspace = null;
    this.saveCallback = null;
    this.cancelCallback = null;

    this.isFormSubmitted = false;
  }

  disableDetailScale(detailScale: Scale) {
    if (detailScale?.scaleType === ScaleType.NoScale) {
      this.scalesData$ = this.scales$;
    } else {
      this.scalesData$ = this.scales$.pipe(
        map((scales) => {
          return scales.filter((x) => x.scaleType !== ScaleType.NoScale);
        })
      );
    }
  }

  onShown() {
    this.createWorkspaceNameInput.nativeElement.select();
  }
}
