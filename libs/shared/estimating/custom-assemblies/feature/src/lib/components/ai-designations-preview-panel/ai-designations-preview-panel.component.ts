import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { AfterViewInit, Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-ai-designations-preview-panel',
  templateUrl: './ai-designations-preview-panel.component.html',
  styleUrls: ['./ai-designations-preview-panel.component.scss'],
  standalone: false
})
export class AiDesignationsPreviewPanelComponent  {

  constructor(

  ) {}
    
}
