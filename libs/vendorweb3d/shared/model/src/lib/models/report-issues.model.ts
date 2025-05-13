export interface ReportFittingIssuesState {
  items: ReportFittingIssues[];
  loading: boolean;
}

export interface ReportFittingIssues {
  description: string;
  id: number;
  issueTypes: string[];
  manufacturer: string;
  status: string;
  submissionDate: Date;
  userEmail: string;
}
