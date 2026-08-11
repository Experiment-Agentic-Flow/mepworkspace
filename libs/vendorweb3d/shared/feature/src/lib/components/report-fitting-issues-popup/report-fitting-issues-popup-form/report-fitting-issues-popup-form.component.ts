import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ChallengeService, Vendorweb3dFittingIssuesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { IssueTypesList, ReportFittingIssueProductInfo } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-report-fitting-issues-popup-form',
  templateUrl: './report-fitting-issues-popup-form.component.html',
  styleUrl: './report-fitting-issues-popup-form.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReportFittingIssuesPopupFormComponent implements OnInit {
  @ViewChild('fileInput') fileInput: ElementRef;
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
    private readonly formBuilder: FormBuilder,
    private readonly challengeService: ChallengeService,
    private readonly fittingIssuesFacade: Vendorweb3dFittingIssuesFacade
  ) {}

  ngOnInit() {
    this.challengeUrl = this.challengeService.getChallengeUrl();
    this.reportFittingIssueForm = this.formBuilder.group({
      issueTypes: ['', [Validators.required]],
      description: ['', [Validators.required, Validators.maxLength(250)]],
      challenge: [null],
    });
  }

  onAltchaComplete(event: CustomEvent): void {
    if (event?.detail?.state === 'verified') {
      this.reportFittingIssueForm.get('challenge').setValue(event.detail.payload);
    }
  }

  onSubmit(): void {
    const { issueTypes, description, challenge } = this.reportFittingIssueForm.value;

    const formData = new FormData();

    formData.append('ProductId', this.reportFittingIssueProductInfo.productId.toString());
    formData.append('FileType', this.reportFittingIssueProductInfo.fileType);
    issueTypes.forEach((issueType: string) => {
      formData.append('IssueTypes', issueType);
    });
    formData.append('Description', description);
    formData.append('Challenge', challenge);

    if (this.reportFittingIssueProductInfo.applicationVersion) {
      formData.append('ApplicationVersion', this.reportFittingIssueProductInfo.applicationVersion.toString());
    }

    if (this.selectedFile) {
      formData.append('Attachment', this.selectedFile, this.selectedFile.name);
    }

    this.fittingIssuesFacade.reportFittingIssue(formData);
  }

  onUploadClick(): void {
    const inputEl = document.getElementById('input');
    inputEl.addEventListener('cancel', (e) => e.stopPropagation());
    this.fileInput.nativeElement.click();
  }

  cancelAction(): void {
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
