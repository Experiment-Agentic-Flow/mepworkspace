import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ChallengeService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { IssueTypesList, ReportFittingIssueProductInfo } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-report-fitting-issues-popup-form',
  templateUrl: './report-fitting-issues-popup-form.component.html',
  styleUrl: './report-fitting-issues-popup-form.component.scss',
  standalone: false,
})
export class ReportFittingIssuesPopupFormComponent {
  @Input() reportFittingIssueProductInfo: ReportFittingIssueProductInfo;
  @Output() cancel = new EventEmitter<void>();

  reportFittingIssueForm: FormGroup;
  challengeUrl: string;
  selectedFile: File | null = null;

  issueTypesList = IssueTypesList;

  get isFileTooLarge(): boolean {
    const maxSizeMB = 2;
    return this.selectedFile?.size > maxSizeMB * 1024 * 1024;
  }

  constructor(
    private formBuilder: FormBuilder,
    private challengeService: ChallengeService
  ) {}

  ngOnInit() {
    this.challengeUrl = this.challengeService.getChallengeUrl();
    this.reportFittingIssueForm = this.formBuilder.group({
      issueTypes: ['', [Validators.required]],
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
    //TODO display success message if successfully sended request
    const { issueTypes, description, challenge } = this.reportFittingIssueForm.value;

    const formData = new FormData();

    const jsonBlob = new Blob(
      [
        JSON.stringify({
          productId: this.reportFittingIssueProductInfo.productId,
          fileType: this.reportFittingIssueProductInfo.fileType,
          description,
          challenge,
          issueTypes,
        }),
      ],
      { type: 'application/json' }
    );
    formData.append('data', jsonBlob);

    if (this.selectedFile) {
      formData.append('attachment', this.selectedFile);
    }
  }

  cancelAction() {
    this.cancel.emit();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.selectedFile = file;
    }
  }

  removeFile(): void {
    this.selectedFile = null;
  }
}
