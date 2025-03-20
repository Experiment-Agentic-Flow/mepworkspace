import { Component, OnInit } from '@angular/core';
import { JobAnalysisFacade } from '@hcworkspace/sxui/job-analysis/data-access';
import { ImportCrossReferencePopup } from '@hcworkspace/sxui/job-analysis/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-job-analysis-import-button',
  templateUrl: './import-button.component.html',
  styleUrls: ['./import-button.component.scss'],
  standalone: false
})
export class ImportButtonComponent implements OnInit {
  isImportCrossReferencePopUpVisible$: Observable<boolean>;

  constructor(
    private jobAnalysisFacade: JobAnalysisFacade
  ) { }

  ngOnInit() {
    this.isImportCrossReferencePopUpVisible$ = this.jobAnalysisFacade.isImportCrossReferencePopUpVisible$;
  }

  onImportClick() {
    const ImportCrossReferencePopup: ImportCrossReferencePopup = {
      flag: true,
      data: null
    };
    this.jobAnalysisFacade.openImportCrossReferenceFilePopUp(ImportCrossReferencePopup)
  }
}
