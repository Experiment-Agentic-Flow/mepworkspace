import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxui/procurement-projects/model';
import { StateService } from '../../application-services/state.service';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  @Input() projectDetails: ProcurementProject;
  @Output() editProjectClicked = new EventEmitter();

  private readonly unsubscribe$ = new Subject<void>();
  addressResponse = new AddressResponse();

  constructor(private stateService: StateService) {}

  ngOnInit(): void {
    this.stateService.address$.pipe(takeUntil(this.unsubscribe$)).subscribe((addressResponse) => {
      if(addressResponse) {
        this.addressResponse = addressResponse;
      }
    });
  }

  onEditClicked() {
    this.editProjectClicked.emit();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
