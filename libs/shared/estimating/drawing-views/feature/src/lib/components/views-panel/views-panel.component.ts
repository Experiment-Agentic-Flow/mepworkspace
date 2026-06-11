import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ViewsFacade, ViewsService } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, of, Subject } from 'rxjs';
import { catchError, filter, map, startWith, switchMap, take, tap } from 'rxjs/operators';
import { ExtendedView } from '../../models/extended-view';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ViewsPanelComponent implements OnInit {
  readonly drawingId = input<string>();
  readonly estimateJobId = input<string>();
  readonly viewsListSection = viewChild('viewsListSection');

  private readonly viewsFacade = inject(ViewsFacade);
  private readonly canvasManager = inject(CanvasManager);
  private readonly viewsService = inject(ViewsService);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);

  private readonly allViews = toSignal(this.viewsFacade.allViews$);
  readonly viewsLoaded = toSignal(this.viewsFacade.loaded$);

  private readonly viewsWithDrawingNames = computed<ExtendedView[]>(() =>
    this.allViews().map((view) => {
      const drawing = this.drawingsApi.allActiveDrawings().find((d) => d.id === view.drawingId);
      return {
        ...view,
        drawingName: drawing?.name ?? '',
        drawingNumber: drawing?.numberText ?? '',
      };
    })
  );

  protected readonly filterQuery = signal('');

  readonly filteredViews = computed(() => {
    const query = this.filterQuery();
    const namedViews = this.viewsWithDrawingNames().filter((view) => view.name);
    const result = query
      ? namedViews.filter((view) => view.name.toLowerCase().includes(query.toLowerCase()))
      : [...namedViews];
    return result.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  });

  readonly formSubmitted$ = new Subject<boolean>();

  readonly selectedPinnedView = signal<ExtendedView | null>(null);

  private readonly isViewNameUnique = (control: AbstractControl): Observable<ValidationErrors | null> => {
    const viewName = control.value;
    return this.viewsService.getViewNameExists(this.drawingId(), viewName).pipe(
      take(1),
      map((viewExists) => (viewExists ? { duplicate: true } : null)),
      catchError(() => of(null))
    );
  };

  readonly saveViewForm = new FormGroup(
    {
      name: new FormControl(null, {
        validators: Validators.required,
        asyncValidators: this.isViewNameUnique,
        updateOn: 'submit',
      }),
    },
    { updateOn: 'submit' }
  );

  constructor() {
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
        filter((status) => status === 'VALID'),
        takeUntilDestroyed()
      )
      .subscribe(() => this.onSubmit());
  }

  ngOnInit(): void {
    this.viewsFacade.loadViewsForEstimate(this.estimateJobId());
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
      estimateJobId: this.estimateJobId(),
      companyId: null,
      creationDate: new Date(),
      drawingId: this.drawingId(),
      name: this.saveViewForm.get('name').value,
      userId: null,
      userName: null,
    };

    this.viewsFacade.createPinnedView(viewToAdd);

    this.saveViewForm.reset();
  }

  deletePinnedView(view: View) {
    this.viewsFacade.deletePinnedView(view);

    const message = this.translocoService.translate('sharedViews.deleteDialog.viewDeleted', {
      viewName: view.name,
    });
    this.toastService.success(message);
  }

  selectPinnedView(view: ExtendedView) {
    this.selectedPinnedView.set(view);
    this.sharedGraphicalTakeoffApi.setNextDrawingViewport({
      drawingId: view.drawingId,
      viewport: view.viewport,
    });
  }
}
