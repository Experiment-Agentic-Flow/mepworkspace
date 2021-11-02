import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
})
export class AutoCountSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;

  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() autoCountLaunchSearch = new EventEmitter();

  private alive = true;

  searchResults$: Observable<SearchResult[]>;

  constructor(private autocountFacade: AutocountFacade, private stateService: StateService) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
  }

  ngOnDestroy(): void {
    this.alive = false;
  }

  /** TODO: maybe move this to drawing */
  private readonly MOCK_URL =
    'https://dev-content.mepdevelopment.com/mep-swag.yolo-07506a2db4834fb9800c1e7b38e921881.png';
  private url = null;

  private reloadTimeoutId: number = -1;

  ngOnInit(): void {
    this.stateService.activeDrawing$.pipe(takeWhile(() => this.alive)).subscribe((drawing) => {
      const url = this.getUrlFromDrawing(drawing);
      if (url === this.url) {
        return;
      }

      this.url = url;
      this.autocountFacade.loadSearchResults(this.url);
    });
    this.searchResults$.pipe(takeWhile(() => this.alive)).subscribe((searches) => {
      this.reloadPendingSearches(searches);
    });
  }

  private reloadPendingSearches(searches: SearchResult[]) {
    if (!Array.isArray(searches)) {
      return;
    }

    const anyPending = searches.some((search) => {
      if (!search.isAbandoned && !search.isDone) {
        return true;
      }

      return search.subSearches.some((subSearch) => !subSearch.isAbandoned && !subSearch.isDone);
    });
    if (!anyPending) {
      return;
    }

    const url = this.url;

    window.clearTimeout(this.reloadTimeoutId);
    this.reloadTimeoutId = window.setTimeout(() => {
      if (this.url !== url) {
        // drawing changed
        return;
      }

      this.autocountFacade.loadSearchResults(url);
    }, 4000);
  }

  /** TODO: maybe move this to drawing */
  private getUrlFromDrawing(drawing: Drawing) {
    if (!drawing?.id) {
      return null;
    }

    return `${this.MOCK_URL}?drawingId=${drawing.id}`;
  }

  onPanelClosed() {
    this.cancelForm();
  }

  private cancelForm() {
    this.autoCountPanelCancelled.emit();
  }

  onLaunchNewSerach() {
    this.autoCountLaunchSearch.emit();
  }
}
