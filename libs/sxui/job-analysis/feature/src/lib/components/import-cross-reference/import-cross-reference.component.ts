import { Component, OnInit } from '@angular/core';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { ImportCrossReferencePopup } from '@hcworkspace/sxui/job-analysis/model';
import { Observable, Subject } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import mockData from './../../assets/json/mockdata.json';

@Component({
  selector: 'mep-import-cross-reference',
  templateUrl: './import-cross-reference.component.html',
  styleUrls: ['./import-cross-reference.component.scss'],
  standalone: false,
})
export class ImportCrossReferenceComponent implements OnInit {
  readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';
  isImportCrossReferencePopUpVisible$: Observable<boolean>;
  public importedFile = [];
  isProgressBar: boolean = false;
  progressValue: number = 0;
  fileName: string = '';
  intialValue: number = 0;
  maxValue: number = 100;
  private readonly unsubscribe$ = new Subject<void>();
  distributorCompanyName = mockData.distributorCompanyName;

  constructor(
    private jobAnalysisFacade: JobAnalysisFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isImportCrossReferencePopUpVisible$ = this.jobAnalysisFacade.isImportCrossReferencePopUpVisible$;
  }

  onUploadPopUpClose() {
    this.closePopUp();
    this.toastService.error(this.translocoService.translate(`${this.translationBaseSelector}.cancelImport`));
  }

  public fileDropOrUpload(event: any, isDraggable) {
    this.isProgressBar = true;
    const file: File = isDraggable ? event[0] : event.target.files[0];
    this.fileName = isDraggable ? event[0].name : event.target.files[0].name;
    this.importedFile = [];

    /**
     * As of now setInterval() is used for adding progress value, once API integration done, will remove this method
     */

    let interval = setInterval(() => {
      if (this.progressValue < this.maxValue) {
        this.progressValue = this.progressValue + 25;
      } else {
        this.importedFile.push(file);
        this.isProgressBar = false;
        this.progressValue = 0;
        clearInterval(interval);
      }
    }, 500);
  }

  disableUploadDiv() {
    if (this.importedFile.length > 0) {
      return 'disable-import';
    }
  }
  public clearEvent(event: any): void {
    event.target.value = '';
  }

  public onRemoveFile(): void {
    this.importedFile = [];
  }
  disabledUploadButton() {
    return this.importedFile.length ? false : true;
  }
  onImport() {
    this.closePopUp();
    this.toastService.success(
      this.translocoService.translate(`${this.translationBaseSelector}.importSuccess`),
      'jobAnalysisImportSuccess'
    );
  }

  closePopUp() {
    const importCrossReference: ImportCrossReferencePopup = {
      flag: false,
      data: null,
    };
    this.jobAnalysisFacade.closeImportCrossReferenceFilePopUp(importCrossReference);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
