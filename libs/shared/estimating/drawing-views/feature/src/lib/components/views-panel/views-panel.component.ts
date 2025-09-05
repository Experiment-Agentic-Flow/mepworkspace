import { AfterViewChecked, Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ViewsFacade, ViewsService } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, Observable, of, Subject } from 'rxjs';
import { catchError, filter, map, startWith, switchMap, take, takeUntil, tap } from 'rxjs/operators';
import { ExtendedView } from '../../models/extended-view';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss'],
  standalone: false,
})
export class ViewsPanelComponent implements OnInit, OnDestroy, AfterViewChecked {
  @Input() drawingId: string;
  @Input() estimateJobId: string;
  @ViewChild('viewsListSection') viewsListSection;

  unsubscribe = new Subject<void>();
  saveViewForm: FormGroup;
  allViews: ExtendedView[] = [];
  filteredViews: ExtendedView[];
  filterValue: string;
  viewsLoaded = false;
  viewsCountCheck: number;
  selectedPinnedView: ExtendedView;
  formSubmitted$ = new Subject<boolean>();
  extendedViews$: Observable<ExtendedView[]>;

  constructor(
    private viewsFacade: ViewsFacade,
    private canvasManager: CanvasManager,
    private viewsService: ViewsService,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.initForm();

    this.extendedViews$ = combineLatest([this.viewsFacade.allViews$, this.drawingsApi.allActiveDrawings$]).pipe(
      map(([views, drawings]) => {
        return views.map((view) => {
          const drawing = drawings.find((drawing) => drawing.id === view.drawingId);
          return {
            ...view,
            drawingName: drawing ? drawing.name : '',
          };
        });
      })
    );

    this.extendedViews$.pipe(takeUntil(this.unsubscribe)).subscribe((x) => {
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
    this.viewsFacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded) => (this.viewsLoaded = loaded));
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

  filterViews(value) {
    this.filterValue = value;
    if (!value) {
      this.filteredViews = [...this.allViews];
    } else {
      this.filteredViews = [...this.allViews.filter((view) => view.name.toLowerCase().includes(value.toLowerCase()))];
    }
    //sort alphabetically: symbols > numbers > letters(not case sensitive)
    this.filteredViews.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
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

    const message = this.translocoService.translate('sharedViews.deleteDialog.viewDeleted', {
      viewName: view.name,
    });
    this.toastService.success(message);
  }

  selectPinnedView(view: ExtendedView) {
    this.selectedPinnedView = view;
    this.sharedGraphicalTakeoffApi.setNextDrawingViewport({
      drawingId: view.drawingId,
      viewport: view.viewport,
    });
  }
}
