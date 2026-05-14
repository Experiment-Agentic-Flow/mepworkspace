import { I18nPluralPipe } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { Export } from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FilesGridComponent } from '../files-grid/files-grid.component';
import { GenerateFileButtonComponent } from '../generate-file-button/generate-file-button.component';

@Component({
  selector: 'mep-files-dashboard',
  imports: [FilesGridComponent, GenerateFileButtonComponent, I18nPluralPipe, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './files-dashboard.component.html',
  styleUrls: ['./files-dashboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FilesDashboardComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  readonly exportFiles = toSignal<Export[]>(this.fileGenerationFacade.getExports$, {
    initialValue: null,
  });
  readonly totalFileItems = computed(() => this.exportFiles()?.length ?? 0);
  readonly loading = computed(() => !this.exportFiles());
  readonly filesGrid = viewChild<FilesGridComponent>('filesGrid');

  protected readonly totalItemsMessageMapping: Record<string, string> = { '=1': '# file', other: '# files' };

  ngOnInit(): void {
    this.fileGenerationFacade.getExports();
  }

  openGenerateNewFileWizard(): void {
    this.router.navigate(['/file-generation/wizard']);
  }
}
