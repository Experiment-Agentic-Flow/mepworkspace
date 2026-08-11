import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';

@Component({
  selector: 'mep-detached-graphical-takeoff-toolbar',
  templateUrl: './detached-graphical-takeoff-toolbar.component.html',
  styleUrls: ['./detached-graphical-takeoff-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DetachedGraphicalTakeoffToolbarComponent implements OnDestroy {
  readonly modeButtonsDataSource = [
    this.toolbarButtonsConfig.pointText,
    this.toolbarButtonsConfig.crosshair,
    this.toolbarButtonsConfig.polar,
  ];

  readonly nonTakeoffButtonsDataSource = [
    this.toolbarButtonsConfig.polygon,
    this.toolbarButtonsConfig.rectangle,
    this.toolbarButtonsConfig.circle,
    this.toolbarButtonsConfig.note,
    this.toolbarButtonsConfig.arrow,
    this.toolbarButtonsConfig.lineHighlighter,
    this.toolbarButtonsConfig.freehandHighlighter,
    this.toolbarButtonsConfig.pen,
    this.toolbarButtonsConfig.dimension,
  ];

  readonly takeoffButtonsDataSource = [
    this.toolbarButtonsConfig.lengthTakeoff,
    this.toolbarButtonsConfig.manualCountTakeoff,
  ];

  readonly unsubscribe$ = new Subject<void>();

  constructor(
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private toolbarButtonsConfig: ToolbarButtonsConfig,
    protected stateService: StateService
  ) {
    if (this.sharedGraphicalTakeoffFeatures.areaTool()) {
      this.takeoffButtonsDataSource.unshift(this.toolbarButtonsConfig.areaTakeoff);
    }

    const enableImageTool = toSignal(this.stateService.enableTrimbleConnectProjects$)();

    if (enableImageTool) {
      this.nonTakeoffButtonsDataSource.push(this.toolbarButtonsConfig.image);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
