import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Router } from '@angular/router';
import { StateService } from '@hcworkspace/shared/annotations/feature';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {

  @Output() deactivateDrawingCompareModeInBase = new EventEmitter<any>();

  constructor(
    private navigationFacade: NavigationFacade
  ) {}

  ngOnInit(): void {
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareModeInBase(): void {
    this.deactivateDrawingCompareModeInBase.emit();
  }

  ngOnDestroy(): void {
    this.navigationFacade.setIsSidebarShown(true);
  }
}
