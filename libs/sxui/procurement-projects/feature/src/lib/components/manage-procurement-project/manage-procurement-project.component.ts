import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { ContractorIntegrationService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { map, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ErpProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { Paginated } from '@hcworkspace/sxui/orders/model';

@Component({
  selector: 'mep-manage-procurement-project',
  templateUrl: './manage-procurement-project.component.html',
  styleUrls: ['./manage-procurement-project.component.scss'],
})
export class ManageProcurementProjectComponent implements OnInit, OnDestroy {
  private unsubscribe = new Subject();

  projectForm: FormGroup;
  erpProjects: ErpProjectResponse[] = [];

  constructor(
    private manageProcurementProjectService: ManageProcurementProjectService,
    private projectsFacade: SxuiProjectsFacade,
    private contractorIntegrationService: ContractorIntegrationService
    ) {}

  ngOnInit(): void {
    this.projectForm = this.manageProcurementProjectService.getProjectForm();
    this.getErpProjects();
  }

  getErpProjects() {
    this.projectsFacade.loadErpProjects();
    this.projectsFacade.erpProjects$.pipe(takeUntil(this.unsubscribe)).subscribe((response) => {
      if(response && response.items) {
        this.erpProjects = [...response.items];

        for(let index = 2; index <= response.totalPages; index++)
        {
          this.contractorIntegrationService.getErpProjects(index).pipe(
            map(
              (pageResult) =>
                <Paginated<ErpProjectResponse>>{
                  ...pageResult,
                  items: [...pageResult.items].map(
                    (erpPojects) => <ErpProjectResponse>{ ...erpPojects }
                  ),
                }
            )).subscribe((response) => {
              response.items.forEach((item) => {
                this.erpProjects.push(item);
              });
            });
        }
      }
    });
  }

  addCustomItem(data) {
    if (!data.text) {
      data.customItem = null;
    } else {
      const newItem = { erpJobCode: data.text } as ErpProjectResponse;
     // this.erpProjects.push(newItem);
      data.customItem = newItem;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
