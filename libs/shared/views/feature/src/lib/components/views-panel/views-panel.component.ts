import { AfterViewChecked, Component, EventEmitter, Input, OnInit, OnDestroy, Output, ViewChild } from '@angular/core';
import { ViewsConfig, ViewsFacade } from '@hcworkspace/shared/views/data-access';
import { View } from '@hcworkspace/shared/views/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpClient } from '@angular/common/http';
// import { DrawingsService } from '@hcworkspace/shared/drawings/data-access';
import { AbstractControl, AsyncValidatorFn, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Observable, of, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { ViewsService } from 'libs/shared/views/data-access/src/lib/services/views.service';
import { ViewsEffects } from 'libs/shared/views/data-access/src/lib/+state/views.effects';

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
    private env: ViewsConfig,
    private viewEffect: ViewsEffects,
    private http: HttpClient
    // private drawingsService: DrawingsService
  ) {}

  ngOnInit(): void {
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
    // this.saveViewForm = new FormGroup({
    //   'name': new FormControl(null, Validators.required)//, this.isViewNameUnique)
    // });
    this.saveViewForm = this.formBuilder.group({
      name: []
    });
  }

  resetForm() {
    this.saveViewForm.reset();
  }

  onSubmit() {
    if(!this.isViewNameUnique()) return;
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

  isViewNameUnique() {
    // const controlName = this.saveViewForm.get('name');
    const controlName = this.saveViewForm.controls['name'];
    console.log(controlName.value);
    // console.log(this.viewsFacade.loadViewsForEstimate(controlName));
    // console.log(this.viewEffect.loadViews$.pipe);
    // console.log(this.viewsLoaded)
    // return this.viewEffect.loadViews$.pipe(
    //   map((data) => {
    //     console.log(data);
    //     if (!controlName.value || (data === controlName.value)) {
    //       controlName.setErrors({duplicate: true});
    //       console.log(controlName.setErrors);
    //       return false;
    //     }
    //     controlName.setErrors(null);
    //     console.log(controlName.setErrors);
    //     return true;
    //   })
    // )
    console.log(this.http.get<View[]>(this.env.viewsURI + "/" + this.estimateJobId))
    return this.viewsService.getViewsForEstimate(this.estimateJobId).pipe(
      map((data) => { //empty?
        if (!controlName.value || (data === controlName.value)) {
          controlName.setErrors({duplicate: true});
          console.log(controlName.setErrors);
          return false;
        }
        controlName.setErrors(null);
        console.log(controlName.setErrors);
        return true;
      })
    )
  }

  // isViewNameUnique(): AsyncValidatorFn {
  // isViewNameUnique() {
  // // isViewNameUnique(control: FormControl): {[uniqueName: string]: boolean} {
  //   // const control = this.saveViewForm.controls['name'];

  //   const controlName = this.saveViewForm.get('name');
  //   return (control: AbstractControl): Observable<ValidationErrors | null> => {
  //   if (!controlName.value
  //   || (this.allViews?.length && this.allViews.some(viewName => viewName.name === controlName.value))) 
  //   {
  //     controlName.setErrors(null);
  //     return;
  //   }
  //   controlName.setErrors(null);
  //   return null;
  // }

    // return (control: AbstractControl): Observable<ValidationErrors | null> => {
    //   return this.drawingsService.drawingNameExists(this.estimateJobId, controlName.value)
    //   .pipe(
    //     map (result => {
    //       if (!controlName || result) { 
    //         controlName.setErrors({duplicate: true});
    //       } else {
    //         controlName.setErrors(null);
    //       }
    //       !result;
    //   })
    //   );
    // }

    // if (!control.value
    //     || (this.allViews?.length && this.allViews.some(viewName => viewName.name === control.value))) {
    //   control.setErrors({duplicate: true});
    //   return false;
    // }
    // control.setErrors(null);
    // return true;
  // }

  // isViewNameUnique2(control2: FormControl): Promise<any> | Observable <any> {
  //   const promise = new Promise<any>((resolve, reject) => {
  //   const controlName = this.saveViewForm.get('name');
  //   if (!controlName.value
  //   || (this.allViews?.length && this.allViews.some(viewName => viewName.name === controlName.value))) 
  //   {
  //     controlName.setErrors(null);
  //     resolve({'duplicate': true});
  //   }
  //   controlName.setErrors(null);
  //   resolve(null);
  // })
  //   return promise;
  // }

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
