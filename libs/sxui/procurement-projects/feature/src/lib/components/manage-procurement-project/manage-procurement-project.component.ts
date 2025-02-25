import { Component, EventEmitter, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { ErpProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-manage-procurement-project',
  templateUrl: './manage-procurement-project.component.html',
  styleUrls: ['./manage-procurement-project.component.scss'],
  standalone: false
})
export class ManageProcurementProjectComponent implements OnInit, OnDestroy {
  @Input() loadErpProjectsEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  isSendToERPEnabled$: Observable<boolean>;

  private unsubscribe = new Subject<void>();

  projectForm: FormGroup;
  erpProjects: ErpProjectResponse[] = [];

  constructor(
    private manageProcurementProjectService: ManageProcurementProjectService,
    private projectsFacade: SxuiProjectsFacade,
    private stateService: StateService,
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;
  }

  ngOnInit(): void {
    this.projectForm = this.manageProcurementProjectService.getProjectForm();

    this.isSendToERPEnabled$.pipe(takeUntil(this.unsubscribe)).subscribe((isEnabled: boolean) => {
      if (isEnabled) {
        this.loadErpProjectsEvent.subscribe(() => {
          this.loadAllErpProjects();
        });
      }
    });
  }

  async loadAllErpProjects() {
    const response = await this.loadErpProjectsByPage();
    this.erpProjects = [...response.erpProjects];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadErpProjectsByPage(index);
      this.erpProjects = [...nextPageResponse.erpProjects];
    }
  }

  async loadErpProjectsByPage(pageNumber = 1): Promise<{ erpProjects: ErpProjectResponse[], totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadErpProjects(pageNumber);
      this.projectsFacade.erpProjects$
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((response) => {
          if (response && response.items) {
            resolve({ erpProjects: response.items, totalPages: response.totalPages });
          }
        });
    });
  }

  addCustomItem(data) {
    if (!data.text) {
      data.customItem = null;
    } else {
      data.customItem = { erpJobCode: data.text } as ErpProjectResponse;;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
