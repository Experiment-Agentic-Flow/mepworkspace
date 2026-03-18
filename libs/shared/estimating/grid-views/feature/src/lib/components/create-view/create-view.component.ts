import { Component, Input, OnInit } from '@angular/core';
import { ReactiveFormsModule, AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { StateService } from '../../application-services/state.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-create-view',
  templateUrl: './create-view.component.html',
  styleUrls: ['./create-view.component.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, SharedLegacyUiModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class CreateViewComponent implements OnInit {
  @Input() gridState: any;
  @Input() inactiveColumnsInfo: string[];

  createViewForm: FormGroup;
  views: View[] = [];
  private unsubscribe$ = new Subject<void>();

  constructor(
    public formBuilder: FormBuilder,
    private mepGridViewsFacade: GridViewsFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.createViewForm = this.formBuilder.group({
      name: ['', [Validators.required]],
    });

    this.mepGridViewsFacade.views$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((views) => views.length > 0)
      )
      .subscribe((views) => {
        this.views = views;
      });

  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.createViewForm.controls;
  }

  onClose() {
    this.mepGridViewsFacade.showCreateViewDialog(false);
  }

  onSaveView() {
    if (this.createViewForm.invalid) {
      return;
    }

    const view: View = {
      id: null,
      name: this.createViewForm.value.name,
      gridConfig: this.gridState,
      inactiveColumnsInfo: this.inactiveColumnsInfo,
    };

    this.mepGridViewsFacade.saveMepGridView(view);
    this.mepGridViewsFacade.showCreateViewDialog(false);
    this.stateService.setGridEdited(false);
  }
}
