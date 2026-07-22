import { Pipe, PipeTransform } from '@angular/core';
import { IssueTypesList } from '@hcworkspace/vendorweb3d/shared/model';

@Pipe({
  name: 'fittingIssueTypes',
  standalone: true,
})
export class FittingIssueTypesPipe implements PipeTransform {
  transform(issueTypes: string | string[]): string {
    if (Array.isArray(issueTypes)) {
      return issueTypes
        .slice(1)
        .map((enumVal) => IssueTypesList.find((item) => item.enumValue === enumVal)?.value)
        .join(', ');
    }

    if (typeof issueTypes === 'string') {
      return IssueTypesList.find((item) => item.enumValue === issueTypes)?.value;
    }
  }
}
