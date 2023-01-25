import { Component, ContentChildren, EventEmitter, Input, OnDestroy, OnInit, Output, QueryList, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import { Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { MEPFormTemplateDirective } from '../../directives/mep-form-template.directive';
import { MEPFormTemplateDirective } from '../../directives/mep-form-template.directive';

@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelHeight: string = 'calc(100vh - 86px)';
  @Input() panelWidth: string = '382';
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() title: string = '';

  @Output() cancelClicked = new EventEmitter<void>();

  @ContentChildren(MEPFormTemplateDirective) mepTemplateDirectives: QueryList<MEPFormTemplateDirective>;

  get detailsTemplate() {
    return this.mepTemplateDirectives?.find(x => x.templateName === "details");
  }

  isOpen = false;

  private unsubscribe$ = new Subject();
  takeoffPanelForm: FormGroup;

  constructor(
    formBuilder: FormBuilder, 
    private sharedTakeoffPanelFacade: TakeoffPanelFacade
  ) {
    this.takeoffPanelForm = formBuilder.group({});
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();

    //Listen to command stream to commit takeoff
    this.sharedTakeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.sharedTakeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.showBusy = false;
      this.isOpen = false;
    });
  }

  ngOnDestroy(): void {
    this.sharedTakeoffPanelFacade.takeoffPanelClosed();
    this.unsubscribe$.next();
  }

  onPanelCloseClicked() {
    this.closePanel();
  }

  onCancelButtonClicked() {
    this.closePanel();
    this.cancelClicked.emit();
  }

  private closePanel() {
    this.showBusy = false;
    this.isOpen = false;
    this.sharedTakeoffPanelFacade.takeoffPanelClosed();
  }

  private toggleVisibilityOnOpenChange() {
    this.sharedTakeoffPanelFacade.isTakeoffPanelOpen$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isOpen) => {
        this.isOpen = isOpen;
      });
  }

  onFormSubmit() {
    //To be removed once submit code added
    console.log('Form Submitted');
  }
}
