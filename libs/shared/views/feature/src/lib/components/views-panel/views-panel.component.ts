import { AfterViewChecked, Component, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild, Directive, forwardRef } from '@angular/core';
import { ViewsFacade } from '@hcworkspace/shared/views/data-access';
import { View } from '@hcworkspace/shared/views/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { AbstractControl, AsyncValidator, AsyncValidatorFn, FormBuilder, FormControl, FormGroup, NG_ASYNC_VALIDATORS, ValidationErrors, Validators } from '@angular/forms';
import { Observable, of, Subject } from 'rxjs';
import { catchError, map, takeUntil } from 'rxjs/operators';
import { ViewsService } from 'libs/shared/views/data-access/src/lib/services/views.service';
import { UniqueViewNameValidator } from './unique-view-name.directive';
import { UniqueViewNameValidator2 } from '../unique-view2.directive';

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

  unsubscribe = new Subject();
  submitted = false;
  saveViewForm: FormGroup;
  allViews: View[] = [];
  filteredViews: View[];
  filterValue: string;
  viewsLoaded = false;
  viewsCountCheck: number;
  selectedPinnedView: View;

  constructor(
    private viewsFacade: ViewsFacade,
    private canvasManager: CanvasManager,
    private formBuilder: FormBuilder,
    private viewsService: ViewsService,
    private uniqueViewNameValidator: UniqueViewNameValidator,
    private uniqueViewNameValidator2: UniqueViewNameValidator2
  ) {}

  ngOnInit(): void {
    console.log('ngonit')
    this.initForm();
    this.viewsFacade.allViews$.pipe(takeUntil(this.unsubscribe)).subscribe(x => {
      if (x.length > this.allViews.length) {
        this.resetForm();
      }
      this.allViews = x.filter(view => view.name);
      if(this.viewsCountCheck == null) {
        this.viewsCountCheck = x.length;
      }
      this.filterViews(this.filterValue);
    });
    this.viewsFacade.loadViewsForEstimate(this.estimateJobId);
    this.viewsFacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe(x => this.viewsLoaded = x);
  }

  ngAfterViewChecked() {
    if(this.viewsCountCheck !== null && this.allViews && this.viewsCountCheck !== this.allViews.length) {
      this.viewsListSection.nativeElement.scrollTop = this.viewsListSection.nativeElement.scrollHeight;
      this.viewsCountCheck = this.allViews.length;
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  initForm() {
    this.saveViewForm = new FormGroup({
      // name: new FormControl('', {asyncValidators: [this.uniqueViewNameValidator.validate.bind(this.uniqueViewNameValidator)], updateOn: 'blur'})
      // 'name': new FormControl(null, {asyncValidators: [this.uniqueViewNameValidator.validate.bind(this.uniqueViewNameValidator)]})
      // 'name': new FormControl(null, {asyncValidators: [this.uniqueViewNameValidator2.validate.bind(this.uniqueViewNameValidator2)]})
      // 'name': new FormControl('', Validators.required, this.isViewNameUnique.bind(this.isViewNameUnique))
      // 'name': new FormControl(null, {validators: Validators.required, asyncValidators: this.isViewNameUnique, updateOn: 'submit'})
      // 'name': new FormControl(null, [] ,this.isViewNameUnique())

      'name': new FormControl(null, {validators: Validators.required, asyncValidators: this.isViewNameUnique()})
    });
    console.log(this.saveViewForm.get('name').value)

    // this.saveViewForm = this.formBuilder.group({
    //   // name: []
    // });
  }

  resetForm() {
    this.saveViewForm.reset();
    console.log('reset')
  }

  onSubmit() {
    // if(!this.isViewNameUnique()) return;
    // console.log(this.saveViewForm.controls['name'])
    // console.log(this.saveViewForm)
    // if(!this.isViewNameUnique()) return;
    // if(!this.saveViewForm.controls['name'].value || this.saveViewForm.controls['name'].errors) return;
    this.submitted = true;
    // if(this.saveViewForm.errors || this.saveViewForm.invalid) return;
    if(this.saveViewForm.controls['name'].errors || this.saveViewForm.invalid) return;
    console.log(this.drawingId)
    const transfromRaw = this.canvasManager.getViewportTransform();
    const newTransform = {
      a: transfromRaw[0],
      b: transfromRaw[1],
      c: transfromRaw[2],
      d: transfromRaw[3],
      tx: transfromRaw[4],
      ty: transfromRaw[5],
    }

    const viewToAdd: View = {
      id: null,
      viewport: newTransform,
      estimateJobId: this.estimateJobId,
      companyId: null,
      creationDate: new Date(),
      drawingId: this.drawingId,
      name: this.saveViewForm.get('name').value,
      userId: null,
      userName: null
    };
    this.viewsFacade.createPinnedView(viewToAdd);
    this.submitted = false;
  }

  assignCopy() {
    this.filteredViews = Object.assign([], this.allViews);
  }

  filterViews(value) {
    this.filterValue = value;
    if(!value) {
      this.assignCopy();
    }
    else {
      this.filteredViews = Object.assign([], this.allViews).filter(view => view.name.indexOf(value) !== -1);
    }
  }

  isViewNameUnique(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      this.submitted = false;
      // console.log(this.saveViewForm)
      // console.log(control.value)
      // if (control.value === '') return new Observable;
      return this.viewsService.getViewNameExists(this.drawingId, control.value).pipe(
        map(viewExists => (viewExists ? { duplicate: true } : null)),
        catchError(() => of(null))
      );
    }
  }



  // isViewNameUnique(control: AbstractControl): Observable<ValidationErrors | null> {
  //   const viewName = control.value;
  //     // console.log(this.saveViewForm)
  //     console.log(control.value)
  //     return this.viewsService.getViewNameExists(this.drawingId, viewName).pipe(
  //       map(viewExists => (viewExists ? { duplicate: true } : null)),
  //       catchError(() => of(null))
  //     );
  //   }


  //   this.viewsService.getViewNameExists(this.drawingId, control.value).subscribe(value => {
  //     console.log(value);
  //     if (!control.value || value) {
  //       control.setErrors({duplicate: true});
  //       return false;
  //     }
  //     control.setErrors(null);
  //     return true;
  //   });

  deletePinnedView(view: View) {
    this.viewsFacade.deletePinnedView(view);
  }

  selectPinnedView(view: View) {
    this.selectedPinnedView = view;
    this.canvasManager.setDrawingView(this.selectedPinnedView.drawingId, this.selectedPinnedView.viewport);
    if (this.drawingId !== this.selectedPinnedView.drawingId) {      
      this.cancelCurrentTakeoff.emit();
    }
  }
}
