import { AfterViewChecked, Component, Input, OnInit } from '@angular/core';
import { ViewsFacade } from '@hcworkspace/shared/views/data-access';
import { View } from '@hcworkspace/shared/views/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-views-panel',
  templateUrl: './views-panel.component.html',
  styleUrls: ['./views-panel.component.scss'],
})
export class ViewsPanelComponent implements OnInit, AfterViewChecked {
  @Input() drawingId: string;
  @Input() estimateJobId: string;
  saveViewForm: FormGroup;
  allViews: View[];
  scrollToBottomOnViewUpdate = false;
  viewsLoaded = false;

  constructor(
    private viewsFacade: ViewsFacade,
    private canvasManager: CanvasManager,
    private formBuilder: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.viewsFacade.allViews$.subscribe(x => {
      this.allViews = x;
    });
    this.viewsFacade.loadViewsForEstimate(this.estimateJobId);
    this.viewsFacade.loaded$.subscribe(x => this.viewsLoaded = x);
  }

  ngAfterViewChecked() {
    if(this.scrollToBottomOnViewUpdate) {
      $("#viewListSection").scrollTop($("#viewListSection")[0].scrollHeight);
      this.scrollToBottomOnViewUpdate = false;
    }
  }

  initForm() {
    this.saveViewForm = this.formBuilder.group({
      name: []
    });
  }

  invalidViewName(): boolean {
    return false;
  }

  onSubmit(e) {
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
    this.scrollToBottomOnViewUpdate = true;
    this.viewsFacade.createView(viewToAdd);
  }

}
