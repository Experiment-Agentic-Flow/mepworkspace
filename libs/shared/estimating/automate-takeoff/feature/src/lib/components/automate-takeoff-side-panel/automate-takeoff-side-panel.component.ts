import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { QuickcountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { QuickcountProcessResult } from '@hcworkspace/shared/estimating/autocount/model';
import { QuickcountResultItem } from 'libs/shared/estimating/autocount/model/src/lib/quickcount/result-item.model';
import groupBy from 'lodash/groupBy';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-automate-takeoff-side-panel',
  templateUrl: './automate-takeoff-side-panel.component.html',
  styleUrls: ['./automate-takeoff-side-panel.component.scss'],
})
export class AutomateTakeoffSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen = false;
  @Output() automateTakeoffPanelCancelled = new EventEmitter();
  @Output() automateTakeoffDrawResults = new EventEmitter();

  processId$: Observable<string>;
  result$: Observable<QuickcountProcessResult>;

  processing$: Observable<boolean>;
  activeDrawingUrl: string;
  activeDrawingName: string;

  processResult: QuickcountProcessResult;
  resultItems: { [path: string]: QuickcountResultItem[] };
  types: string[];

  private readonly unsubscribe = new Subject<void>();

  constructor(private quickcountFacade: QuickcountFacade, private stateService: StateService) {
    this.processId$ = this.quickcountFacade.activeDrawingProcessId$;
    this.result$ = this.quickcountFacade.results$;
    this.processing$ = this.quickcountFacade.isProcessing$;
  }

  ngOnInit(): void {
    this.processId$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      if (result) {
        this.getProcessingResults(result);
      }
    });

    this.stateService.activeDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((drawing) => {
      if (drawing && this.activeDrawingName === drawing.name) return;
      this.activeDrawingUrl = drawing?.pdfPath;
      this.activeDrawingName = drawing?.name;
      this.types = undefined;
      this.resultItems = undefined;
    });

    this.result$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      if (!result) {
        return;
      }
      this.groupResultItems(result);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  drawResults(type: string) {
    this.automateTakeoffDrawResults.emit({
      items: this.resultItems[type],
      imageHeight: this.processResult.imageHeight,
    });
  }

  getProcessingResults(processId: string) {
    this.quickcountFacade.loadProcessResults(processId);
  }

  launchQuickcount() {
    this.quickcountFacade.processDrawing(this.activeDrawingUrl, this.activeDrawingName);
  }

  groupResultItems(result: QuickcountProcessResult) {
    this.processResult = result;
    this.resultItems = groupBy(result.items, (item) => item.description);

    for (let type of Object.keys(this.resultItems)) {
      if (!type) {
        delete this.resultItems[type];
        continue;
      }
      this.resultItems[type] = this.resultItems[type].filter(
        (item) => item.path.toLowerCase().includes('electrical') || item.path.toLowerCase().includes('mechanical')
      );
      if (this.resultItems[type].length == 0) {
        delete this.resultItems[type];
      }
    }
    this.types = Object.keys(this.resultItems);
  }

  onPanelClosed() {
    this.automateTakeoffPanelCancelled.emit();
  }
}
