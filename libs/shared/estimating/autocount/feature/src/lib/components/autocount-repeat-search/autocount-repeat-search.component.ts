import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { Annotation, AnnotationGroup, WorkspaceAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { PatternUtils } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-autocount-repeat-search',
  templateUrl: './autocount-repeat-search.component.html',
  styleUrls: ['./autocount-repeat-search.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AutocountRepeatSearchComponent {
  @Output() repeatSearch = new EventEmitter();
  @Output() close = new EventEmitter();

  searchResults$: Observable<SearchResult[]>;
  allActiveDrawings$: Observable<Drawing[]>;
  allWorkspaces: Annotation[];

  selectedSearches: Set<string>;
  repeatTargets: { pngPath: string; svgPath?: string; workspace?: WorkspaceAnnotation }[];

  constructor(
    private autocountFacade: AutocountFacade,
    private stateService: StateService,
    private searchResultService: SearchResultService,
    private patternUtils: PatternUtils
  ) {
    this.selectedSearches = new Set([]);
    this.repeatTargets = [];
    this.allWorkspaces = [];

    this.searchResults$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches.filter((s) => s.isDone && s.isRepeatable))
    );

    this.allActiveDrawings$ = combineLatest([
      this.stateService.activeDrawing$,
      this.stateService.allActiveDrawings$,
    ]).pipe(
      filter(([activeDrawing, _]) => Boolean(activeDrawing)),
      map(([activeDrawing, allActiveDrawings]) =>
        allActiveDrawings.filter((d) => d.isDigitalDrawing && d.pngPath && d.id !== activeDrawing.id)
      )
    );

    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      if (estimateId) {
        this.stateService
          .getWorkspacesByEstimateId(estimateId)
          .pipe(take(1))
          .subscribe((annotationWorkspaceDomainList: AnnotationGroup[]) => {
            annotationWorkspaceDomainList.forEach((annotationWorkspaceDomain) => {
              this.allWorkspaces = this.allWorkspaces.concat(annotationWorkspaceDomain.annotations);
            });
          });
      }
    });
  }

  onCancel() {
    this.reset();
  }

  async onSearch() {
    const requestTargetData = await this.patternUtils.buildRequestTargetData(this.repeatTargets);
    this.autocountFacade.repeatSearches([...this.selectedSearches.values()], requestTargetData);

    this.reset();
  }

  private reset() {
    this.close.emit();
    this.selectedSearches.clear();
    this.repeatTargets = [];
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

  onRepeatTargetItemClicked(drawing: Drawing, workspace?: WorkspaceAnnotation) {
    const index = this.repeatTargets.findIndex((data) => {
      return (
        data.pngPath === drawing.pngPath && data.svgPath === drawing.imagePath && data.workspace?.id === workspace?.id
      );
    });

    if (index > -1) {
      this.repeatTargets.splice(index, 1);
    } else {
      this.repeatTargets.push({
        pngPath: drawing.pngPath,
        svgPath: drawing.imagePath,
        workspace,
      });
    }
  }

  checkTargetAlreadySelected(pngPath: string, workspace?: Annotation): boolean {
    return this.repeatTargets.some((target) => {
      return target.pngPath === pngPath && target.workspace === workspace;
    });
  }
}
