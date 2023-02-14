import { Component, ContentChildren, Input, OnDestroy, OnInit, QueryList, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import { Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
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

  @ContentChildren(MEPFormTemplateDirective) mepTemplateDirectives: QueryList<MEPFormTemplateDirective>;

  get detailsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'details');
  }

  isOpen = false;

  private unsubscribe$ = new Subject();
  takeoffPanelForm: FormGroup;

  constructor(formBuilder: FormBuilder, private takeoffPanelFacade: TakeoffPanelFacade) {
    this.takeoffPanelForm = formBuilder.group({});
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();

    this.takeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelClosed();
    });
  }

  onPanelCloseClicked() {
    this.handlePanelClosed();
  }

  onCancelButtonClicked() {
    this.handlePanelClosed();
  }

  private handlePanelClosed() {
    this.takeoffPanelFacade.takeoffPanelCancelled();
    this.showBusy = false;
    this.isOpen = false;
  }

  private toggleVisibilityOnOpenChange() {
    this.takeoffPanelFacade.isTakeoffPanelOpen$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isOpen) => {
        this.isOpen = isOpen;
      });
  }

  onFormSubmit() {
    console.log('Form Submitted'); // To be removed once submit code added
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelClosed();
    this.unsubscribe$.next();
  }
}
