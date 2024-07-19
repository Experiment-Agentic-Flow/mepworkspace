import { AfterViewChecked, Component, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild } from '@angular/core';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Observable, of, Subject } from 'rxjs';
import { catchError, filter, map, startWith, switchMap, take, takeUntil, tap } from 'rxjs/operators';
import { ViewsService } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss'],
})
export class ViewsPanelComponent implements OnInit, OnDestroy, AfterViewChecked {
  @Input() drawingId: string;
  @Input() estimateJobId: string;
  @Output() cancelCurrentTakeoff: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('viewsListSection') viewsListSection;

  unsubscribe = new Subject<void>();
  saveViewForm: FormGroup;
  allViews: View[] = [];
  filteredViews: View[];
  filterValue: string;
  viewsLoaded = false;
  viewsCountCheck: number;
  selectedPinnedView: View;
  formSubmitted$ = new Subject<boolean>();
  drawingName: string;
  allDrawings: Drawing[];

  constructor(
    private viewsFacade: ViewsFacade,
    private canvasManager: CanvasManager,
    private viewsService: ViewsService,
    private drawingsApi: DrawingsApi
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.viewsFacade.allViews$.pipe(takeUntil(this.unsubscribe)).subscribe((x) => {
      if (x.length > this.allViews.length) {
        this.resetForm();
      }
      this.allViews = x.filter((view) => view.name);
      if (this.viewsCountCheck == null) {
        this.viewsCountCheck = x.length;
      }
      this.filterViews(this.filterValue);
    });
    this.viewsFacade.loadViewsForEstimate(this.estimateJobId);
    this.viewsFacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((x) => (this.viewsLoaded = x));

    this.drawingsApi.allActiveDrawings$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((allDrawings) => (this.allDrawings = allDrawings));
  }

  ngAfterViewChecked() {
    if (this.viewsCountCheck !== null && this.allViews && this.viewsCountCheck !== this.allViews.length) {
      this.scrollViewsListToBottom();
      this.viewsCountCheck = this.allViews.length;
    }
  }

  private scrollViewsListToBottom() {
    this.viewsListSection.nativeElement.scrollTop = this.viewsListSection.nativeElement.scrollHeight;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initForm() {
    this.saveViewForm = new FormGroup(
      {
        name: new FormControl(null, {
          validators: Validators.required,
          asyncValidators: this.isViewNameUnique,
          updateOn: 'submit',
        }),
      },
      { updateOn: 'submit' }
    );

    this.formSubmitted$
      .pipe(
        tap(() => this.saveViewForm.markAsDirty()),
        switchMap(() =>
          this.saveViewForm.statusChanges.pipe(
            startWith(this.saveViewForm.status),
            filter((status) => status !== 'PENDING'),
            take(1)
          )
        ),
        filter((status) => status === 'VALID')
      )
      .subscribe(() => this.onSubmit());
  }

  resetForm() {
    this.saveViewForm.reset();
  }

  onSubmit() {
    const transformRaw = this.canvasManager.getViewportTransform();
    const newTransform = {
      a: transformRaw[0],
      b: transformRaw[1],
      c: transformRaw[2],
      d: transformRaw[3],
      tx: transformRaw[4],
      ty: transformRaw[5],
    };
    const viewToAdd: View = {
      id: null,
      viewport: newTransform,
      estimateJobId: this.estimateJobId,
      companyId: null,
      creationDate: new Date(),
      drawingId: this.drawingId,
      name: this.saveViewForm.get('name').value,
      userId: null,
      userName: null,
    };

    this.viewsFacade.createPinnedView(viewToAdd);
  }

  assignCopy() {
    this.filteredViews = Object.assign([], this.allViews);
  }

  filterViews(value) {
    this.filterValue = value;
    if (!value) {
      this.assignCopy();
    } else {
      this.filteredViews = Object.assign([], this.allViews).filter((view) => view.name.indexOf(value) !== -1);
    }
    //sort alphabetically: symbols > numbers > letters(not case sensitive)
    this.filteredViews.sort((a, b)=> a.name.localeCompare(b.name, undefined, {sensitivity: 'base'}));
  }

  isViewNameUnique = (control: AbstractControl): Observable<ValidationErrors | null> => {
    const viewName = control.value;

    return this.viewsService.getViewNameExists(this.drawingId, viewName).pipe(
      take(1),
      map((viewExists) => {
        return viewExists ? { duplicate: true } : null;
      }),
      catchError(() => of(null))
    );
  };

  deletePinnedView(view: View) {
    this.viewsFacade.deletePinnedView(view);
  }

  selectPinnedView(view: View) {
    this.selectedPinnedView = view;
    this.canvasManager.setDrawingView(this.selectedPinnedView.drawingId, this.selectedPinnedView.viewport);
    if (this.drawingId !== this.selectedPinnedView.drawingId) {
      this.cancelCurrentTakeoff.emit(this.selectedPinnedView.drawingId);
    }
  }

  displayDrawingName(drawingId: string) {
    const drawingName = this.allDrawings.find((drawing) => drawing.id === drawingId);
    return drawingName.name;
  }
}
