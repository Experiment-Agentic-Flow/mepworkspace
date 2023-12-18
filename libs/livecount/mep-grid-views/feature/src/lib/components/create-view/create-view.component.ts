import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { StateService } from '../../application-services/state.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

@Component({
  selector: 'mep-create-view',
  templateUrl: './create-view.component.html',
  styleUrls: ['./create-view.component.scss'],
})
export class CreateViewComponent implements OnInit {
  @Input() gridState: any;
  @Input() groupInfo: string[];
  @Input() hiddenColumnsInfo: string[];

  createViewForm: FormGroup;
  views: View[] = [];
  viewSettingsGroupKey: string;
  private unsubscribe$ = new Subject<void>();

  constructor(
    public formBuilder: FormBuilder,
    private mepGridViewsFacade: MepGridViewsFacade,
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

    this.stateService.viewSettingsGroupKey$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((viewSettingsGroupKey) => !!viewSettingsGroupKey)
      )
      .subscribe((viewSettingsGroupKey) => {
        this.viewSettingsGroupKey = viewSettingsGroupKey;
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
      groupInfo: this.groupInfo,
      hiddenColumnsInfo: this.hiddenColumnsInfo
    };

    this.mepGridViewsFacade.saveMepGridView(this.viewSettingsGroupKey, view);
    this.mepGridViewsFacade.showCreateViewDialog(false);
    this.stateService.setGridEdited(false);
  }
}
