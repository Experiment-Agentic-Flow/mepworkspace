import { ReportFittingIssues } from '../..';

export interface ReportIssueTypeFilter {
  value: (string | ((rowData: ReportFittingIssues) => string))[];
  text: string;
}
