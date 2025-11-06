import { Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { MepTileComponent } from '@hcworkspace/shared/user-interface/mep-tile';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-estimate-landing-page',
  templateUrl: './estimate-landing-page.component.html',
  styleUrls: ['./estimate-landing-page.component.scss'],
  standalone: true,
  imports: [MepTileComponent, FormsModule, TranslocoDirective],
})
export class EstimateLandingPageComponent {
  private selectedEstimate = this.estimatesApi.selectedEstimate;

  estimateName = computed(() => this.selectedEstimate()?.name || '');

  constructor(private estimatesApi: EstimatesApi) {}

  tiles = [
    {
      icon: '/assets/images/menu/icon-drawings.svg',
      title: 'Drawings',
      description: 'Import and manage your construction drawings with precision and ease.',
      subDescriptions: ['Upload PDF files', 'Document version tracking'],
      buttonText: 'Add drawings',
      action: () => this.onAddDrawings(),
    },
    {
      icon: '/assets/estimation/images/wbs-outline.svg',
      title: 'Work Breakdowns',
      description: 'Organize your project into phases and manageable work segments.',
      subDescriptions: ['Create estimate level work structures', 'Phase and milestone tracking'],
      buttonText: 'Set up work breakdowns',
      action: () => this.onSetupWorkBreakdowns(),
    },
    {
      icon: '/assets/images/icon-designations_20.svg',
      title: 'Designations',
      description: 'Designate speciality items that are associated with the group.',
      subDescriptions: ['Detect designations from schedules', 'Update prices with vendor quotes'],
      buttonText: 'Create designation',
      action: () => this.onCreateDesignation(),
    },
    {
      icon: '/assets/images/menu/icon-takeoff.svg',
      title: 'Takeoff',
      description: 'Measure and quantify materials directly from your drawings.',
      subDescriptions: ['Count objects and components', 'Integrated material database'],
      buttonText: 'Perform takeoff',
      action: () => this.onPerformTakeoff(),
    },
  ];

  onAddDrawings(): void {
    console.log('Add drawings clicked');
    // TODO: Implement navigation or action
  }

  onSetupWorkBreakdowns(): void {
    console.log('Setup work breakdowns clicked');
    // TODO: Implement navigation or action
  }

  onCreateDesignation(): void {
    console.log('Create designation clicked');
    // TODO: Implement navigation or action
  }

  onPerformTakeoff(): void {
    console.log('Perform takeoff clicked');
    // TODO: Implement navigation or action
  }
}
