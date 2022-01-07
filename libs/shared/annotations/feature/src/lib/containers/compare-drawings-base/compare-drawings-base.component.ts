import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {

  @Output() deactivateDrawingCompareMode = new EventEmitter<any>();

  constructor(
    private navigationFacade: NavigationFacade
  ) {}

  ngOnInit(): void {
    this.navigationFacade.setIsSidebarShown(false);
  }

  onDeactivateDrawingCompareMode(): void {
    this.deactivateDrawingCompareMode.emit();
  }

  ngOnDestroy(): void {
    this.navigationFacade.setIsSidebarShown(true);
  }
}
