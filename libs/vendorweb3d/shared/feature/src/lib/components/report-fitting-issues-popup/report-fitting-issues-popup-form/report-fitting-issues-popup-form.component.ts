import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-report-fitting-issues-popup-form',
  templateUrl: './report-fitting-issues-popup-form.component.html',
  styleUrl: './report-fitting-issues-popup-form.component.scss',
  standalone: false,
})
export class ReportFittingIssuesPopupFormComponent {
  @Output() cancel = new EventEmitter<void>();

  reportFittingIssueForm: FormGroup;
  // protected readonly FormValidTypes = FormValidTypes;
  challengeUrl: string;

  issueTypesList = [
    {
      value: 'New Catalog Updated',
    },
    {
      value: 'Incorrect Sizing',
    },
    {
      value: 'Incorrect Fitmen',
    },
    {
      value: 'Data Inaccurate',
    },
    {
      value: 'Missing Sizes',
    },
    {
      value: 'Incompatible',
    },
    {
      value: 'Other',
    },
  ];
  get issueType(): FormControl {
    return this.reportFittingIssueForm.get('issueType') as FormControl;
  }

  get description(): FormControl {
    return this.reportFittingIssueForm.get('description') as FormControl;
  }

  get challenge(): FormControl {
    return this.reportFittingIssueForm.get('challenge') as FormControl;
  }

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    // this.challengeUrl = this.contactUsService.getChallengeUrl();
    this.reportFittingIssueForm = this.formBuilder.group({
      issueType: ['', [Validators.required]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      challenge: [null],
    });
  }

  onAltchaComplete(event: CustomEvent): void {
    if (event?.detail?.state === 'verified') {
      this.reportFittingIssueForm.get('challenge').setValue(event.detail.payload);
    }
  }

  onSubmit(): void {
    const { issueType, description, challenge } = this.reportFittingIssueForm.value;
    const reportFittingIssue = { issueType, description, challenge };
  }

  cancelAction() {
    this.cancel.emit();
  }
}
