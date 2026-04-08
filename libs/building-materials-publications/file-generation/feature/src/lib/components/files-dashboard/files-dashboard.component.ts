import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FilesGridComponent } from '../files-grid/files-grid.component';
import { GenerateFileButtonComponent } from '../generate-file-button/generate-file-button.component';

@Component({
  selector: 'mep-files-dashboard',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, FilesGridComponent, GenerateFileButtonComponent],
  templateUrl: './files-dashboard.component.html',
  styleUrls: ['./files-dashboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesDashboardComponent {
  private router = inject(Router);

  protected isEmptyFilesList = false;

  // TODO: Remove mock data and implement real data fetching logic
  mockFiles = {
    items: [
      {
        fileName: 'Easton Bussman.pdf',
        status: 'Ready',
        changes: 12,
        publicationType: 'ES',
        section: '290',
        page: 12,
        manufacturerName: 'Easton Bussman',
        uccNumber: '121312',
        tscZone: '0',
        issueDate: '2026-01-15',
        creationDate: '2026-01-10',
        creationCount: 3,
        createdBy: 'jdoe',
        mergeDate: '2026-01-16',
        mergeCount: 1,
        mergedBy: 'asmith',
        format: '',
        fieldSet: 'Standard',
      },
      {
        fileName: 'BXand Flex Fittings 1.pdf',
        status: 'Ready',
        changes: 18,
        publicationType: 'ES',
        section: '580',
        page: 12,
        manufacturerName: 'BXand Flex Fittings',
        uccNumber: '051713',
        tscZone: '0',
        issueDate: '2026-02-02',
        creationDate: '2026-01-28',
        creationCount: 2,
        createdBy: 'mjones',
        mergeDate: '2026-02-04',
        mergeCount: 1,
        mergedBy: 'knguyen',
        format: '',
        fieldSet: 'Extended',
      },
      {
        fileName: 'Sea Gulloln.pdf',
        status: 'Failed',
        changes: 0,
        publicationType: 'ES',
        section: '360',
        page: 12,
        manufacturerName: 'Sea Gulloln',
        uccNumber: '785652',
        tscZone: '0',
        issueDate: '2026-03-01',
        creationDate: '2026-02-25',
        creationCount: 4,
        createdBy: 'rbrown',
        mergeDate: '2026-03-03',
        mergeCount: 2,
        mergedBy: 'jdoe',
        format: '',
        fieldSet: 'Standard',
      },
      {
        fileName: 'Panasonic.pdf',
        status: 'Failed',
        changes: 0,
        publicationType: 'ES',
        section: '40',
        page: 12,
        manufacturerName: 'Panasonic Ventilation Fans',
        uccNumber: '37988',
        tscZone: '0',
        issueDate: '2026-01-30',
        creationDate: '2026-01-22',
        creationCount: 1,
        createdBy: 'knguyen',
        mergeDate: '2026-02-01',
        mergeCount: 1,
        mergedBy: 'knguyen',
        format: '',
        fieldSet: 'Compliance',
      },
      {
        fileName: 'Siltron.pdf',
        status: 'Ready',
        changes: 3,
        publicationType: 'ES',
        section: '720',
        page: 20,
        manufacturerName: 'Siltron',
        uccNumber: '37988',
        tscZone: '0',
        issueDate: '2026-02-20',
        creationDate: '2026-02-18',
        creationCount: 2,
        createdBy: 'asmith',
        mergeDate: '2026-02-21',
        mergeCount: 1,
        mergedBy: 'mjones',
        format: '',
        fieldSet: 'Pricing',
      },
    ],
    totalItems: 5,
  };

  openGenerateNewFileWizard(): void {
    this.router.navigate(['/file-generation/wizard']);
  }
}
