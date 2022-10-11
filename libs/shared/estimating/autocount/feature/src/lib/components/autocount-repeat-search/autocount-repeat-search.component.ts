import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';
import { Annotation } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-autocount-repeat-search',
  templateUrl: './autocount-repeat-search.component.html',
  styleUrls: ['./autocount-repeat-search.component.scss'],
})
export class AutocountRepeatSearchComponent {
  @Output() repeatSearch = new EventEmitter();
  @Output() close = new EventEmitter();

  searchResults$: Observable<SearchResult[]>;
  allDrawings$: Observable<Drawing[]>;
  allWorkspaces$: Observable<any>;

  selectedSearches: Set<string>;
  repeatData: { pngPath: string; workspace: Annotation }[];

  hasWorkspaces: boolean = false;
  estimateId: string;

  constructor(
    private autocountFacade: AutocountFacade,
    private stateService: StateService,
    private searchResultService: SearchResultService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches.filter((s) => s.isDone && s.isRepeatable))
    );

    this.allDrawings$ = combineLatest([this.stateService.activeDrawing$, this.stateService.allDrawings$]).pipe(
      filter(([activeDrawing, _]) => Boolean(activeDrawing)),
      map(([activeDrawing, allDrawings]) =>
        allDrawings.filter((d) => d.isDigitalDrawing && d.pngPath && d.id !== activeDrawing.id)
      )
    );

    this.stateService.selectedEstimateId$.subscribe((estimateId) => {
      if (estimateId) {
        const workspaces = [];
        this.allWorkspaces$ = this.stateService.getWorkspacesByEstimateIdAndGroupTypes(estimateId, workspaces).pipe(take(1));
      }
    });

    this.selectedSearches = new Set([]);
    this.repeatData = [];
  }

  onCancel() {
    this.reset();
  }

  onSearch() {
    const targets: { fileUrl: string; workspace: Annotation }[] = this.repeatData.map((repeatData) => {
      return {
        fileUrl: repeatData.pngPath,
        workspace: repeatData.workspace,
      };
    });
    this.autocountFacade.repeatSearches([...this.selectedSearches.values()], targets);

    this.reset();
  }

  private reset() {
    this.selectedSearches.clear();
    this.repeatData.clear();
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  onSearchResultItemClicked(item: SearchResult) {
    if (this.selectedSearches.has(item.searchId)) {
      this.selectedSearches.delete(item.searchId);
    } else {
      this.selectedSearches.add(item.searchId);
    }
  }

  onRepeatTargetItemClicked(drawing: Drawing, workspace: Annotation) {
    // if (this.repeatData.has({ pngPath: drawing.pngPath, workspace })) {
    //   this.repeatData.delete({ pngPath: drawing.pngPath, workspace });
    // } else {
    //   this.repeatData.add({ pngPath: drawing.pngPath, workspace });
    // }

    this.repeatData.find((data) => {
      if (data.pngPath === drawing.pngPath && data.workspace.id === workspace.id) {
        this.repeatData.remove(data);
      }
    });

    this.repeatData.push({ pngPath: drawing.pngPath, workspace });
  }
}
