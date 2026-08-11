import {
  Component,
  computed,
  effect,
  ElementRef,
  OnInit,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SharedGraphicalTakeoffApi, WorkspaceToCreate } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { scaleCalibrationToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';

@Component({
  selector: 'mep-create-workspace-popup',
  templateUrl: './create-workspace-popup.component.html',
  styleUrls: ['./create-workspace-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateWorkspacePopupComponent implements OnInit {
  @ViewChild('createWorkspaceNameInput') createWorkspaceNameInput: ElementRef;
  readonly workspaceToCreate = this.sharedGraphicalTakeoffApi.workspaceToCreate;

  private readonly calibratedScale = signal<Scale>(undefined);

  private readonly scales = toSignal(this.scalesService.scales$);
  readonly scalesData = computed(() => {
    const detailScale = this.workspaceToCreate()?.workspace.detailScale;

    const scales =
      detailScale?.scaleType === ScaleType.NoScale
        ? this.scales().filter((scale) => Boolean(scale))
        : this.scales().filter((x) => x && x.scaleType !== ScaleType.NoScale);

    if (this.calibratedScale()) {
      scales.push(this.calibratedScale());
    }

    return scales;
  });
  isCustomScaleSelected = false;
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
    private scalesService: ScalesService,
    private sessionStorage: SessionStorageService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private stateService: StateService
  ) {
    this.form = new FormGroup({
      label: new FormControl('', [Validators.required]),
      detailScale: new FormControl(null, [Validators.required]),
      skip: new FormControl(false),
    });
    this.stateService.isCurrentDrawingScaleIsometric$.pipe(takeUntilDestroyed()).subscribe((isIsometric) => {
      if (isIsometric) {
        this.detailScale.disable();
      } else {
        this.detailScale.enable();
      }
    });

    effect(() => {
      const workspaceToCreate = this.workspaceToCreate();
      if (workspaceToCreate) {
        this.display(workspaceToCreate);
      }
    });
  }

  ngOnInit(): void {
    this.reset();
  }

  private display(data: WorkspaceToCreate) {
    const workspace = data.workspace;
    this.label.setValue(workspace.label);
    this.setDetailScaleValue(workspace.detailScale);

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

    const scale = this.scales().find((scale) => scale?.id === detailScaleId);
    if (scale) {
      this.detailScale.setValue(scale);
    }
  }

  onContentReady(e) {
    const contentElement = e.component.content();
    // by removing the 'dx-popup-content-scrollable' class the native scrolling is disabled
    // see HON-23300
    contentElement.parentElement.style.overflow = 'visible';
    contentElement.classList.remove('dx-popup-content-scrollable');
  }

  save() {
    const workspaceToCreate = this.workspaceToCreate();
    if (!workspaceToCreate) {
      return;
    }

    this.label.setValue((this.label.value || '').trim());

    this.isFormSubmitted = true;
    if (this.form.invalid) {
      return;
    }

    (workspaceToCreate.workspace as any).set({
      label: this.label.value,
      detailScale: this.detailScale.value,
    });
    workspaceToCreate.saveCallback();

    this.sessionStorage.set(this.SKIP_STORAGE_KEY, this.skip.value);
    this.reset();
  }

  cancel() {
    if (!this.isCustomScaleSelected) {
      const workspaceToCreate = this.workspaceToCreate();
      if (!workspaceToCreate) {
        return;
      }

      workspaceToCreate.cancelCallback();

      this.reset();
    }
  }

  private reset() {
    this.sharedGraphicalTakeoffApi.resetWorkspaceToCreate();
    this.calibratedScale.set(undefined);

    this.isFormSubmitted = false;
  }

  onShown() {
    this.createWorkspaceNameInput.nativeElement.select();
  }

  onCalibrate() {
    this.isCustomScaleSelected = true;
    this.sharedGraphicalTakeoffApi.setCanvasTool(
      {
        name: scaleCalibrationToolName,
        pendingCalibration: {
          scale: undefined,
          saveCallback: (detailScale) => {
            this.calibratedScale.set(detailScale);
            this.detailScale.setValue(detailScale);
            this.isCustomScaleSelected = false;
          },
          cancelCallback: () => {
            this.isCustomScaleSelected = false;
          },
        },
      },
      false
    );
  }
}
