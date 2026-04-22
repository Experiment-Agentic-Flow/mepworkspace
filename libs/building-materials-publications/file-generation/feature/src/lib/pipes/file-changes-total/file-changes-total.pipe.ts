import { Pipe, PipeTransform } from '@angular/core';
import { ExportChangesDetails } from '@hcworkspace/building-materials-publications/file-generation/model';

@Pipe({
  name: 'fileChangesTotal',
  standalone: true,
})
export class FileChangesTotalPipe implements PipeTransform {
  transform(changesDetails: ExportChangesDetails): string {
    if (!changesDetails) {
      return '';
    }

    return Object.values(changesDetails)
      .reduce((total, value) => total + value, 0)
      .toString();
  }
}
