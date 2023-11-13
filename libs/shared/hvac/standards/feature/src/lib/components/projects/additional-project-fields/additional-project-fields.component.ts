import { Component, OnInit } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { AdditionalProjectFieldsService } from '../../../services/additional-project-fields.service';
import { SharedPlatformProjectsDataAccessModule } from  '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'mep-additional-project-fields',
  templateUrl: './additional-project-fields.component.html',
  styleUrls: ['./additional-project-fields.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    FormsModule,
    ReactiveFormsModule,
    SharedLegacyUiModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsDataAccessModule,
    SharedPlatformProjectsFeatureModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ]
})
export class AdditionalProjectFieldsComponent implements OnInit {
  projectForm: FormGroup;

  constructor(private additionalProjectFieldsService: AdditionalProjectFieldsService) { }

  ngOnInit(): void {
    this.projectForm = this.additionalProjectFieldsService.getProjectForm();
  }
}
