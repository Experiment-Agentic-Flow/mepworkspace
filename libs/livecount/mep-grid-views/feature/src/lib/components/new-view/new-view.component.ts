import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { View } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Guid } from 'guid-typescript';
import { StateService } from '../../application-services/state.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-new-view',
  templateUrl: './new-view.component.html',
  styleUrls: ['./new-view.component.scss'],
})
export class NewViewComponent implements OnInit {
  @Input() gridState: any;
  views: View[] = [];
  createViewForm: FormGroup;
  private unsubscribe$ = new Subject();
  viewSettingsGroupKey: string;

  constructor(
    public formBuilder: FormBuilder,
    private mepGridViewsFacade: MepGridViewsFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.createViewForm = this.formBuilder.group({
      name: ['', [Validators.required]],
    });

    this.stateService.userSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((userSettings) => {
      if (userSettings) {
        this.views = userSettings.gridViews;
      }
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
    this.mepGridViewsFacade.toggleCreateViewDialog(false);
  }

  onSaveView() {
    if (this.createViewForm.invalid) {
      return;
    }

    let view: View = { id: Guid.create().toString(), name: this.createViewForm.value.name, gridConfig: this.gridState };
    //let gridViews = [...this.views, view];

    // this.stateService.updateUserSettings('gridViews', gridViews);

    this.mepGridViewsFacade.saveMepGridView(this.viewSettingsGroupKey, view);
    this.stateService.setSelectedViewId(view.id);
    this.mepGridViewsFacade.toggleCreateViewDialog(false);
    this.stateService.setGridEdited(false);
  }
}
