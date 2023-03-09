import {
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
} from '@angular/core';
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
  @ContentChildren(MEPFormTemplateDirective) mepTemplateDirectives: QueryList<MEPFormTemplateDirective>;
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelHeight: string = 'calc(100vh - 86px)';
  @Input() panelWidth: string = '382';
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() title: string = '';

  @Output() committed = new EventEmitter<void>();

  private unsubscribe$ = new Subject();

  get detailsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'details');
  }

  get priceLaborDetailsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'priceLaborDetails');
  }

  isOpen = false;
  takeoffPanelForm: FormGroup;

  constructor(formBuilder: FormBuilder, private takeoffPanelFacade: TakeoffPanelFacade) {
    this.takeoffPanelForm = formBuilder.group({});
    this.takeoffPanelForm.addControl('workBreakdowns', new FormGroup({}));
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();

    this.takeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });
  }

  onPanelCloseClicked() {
    this.takeoffPanelFacade.takeoffPanelClosed();
    this.showBusy = false;
    this.isOpen = false;
  }

  onCancelButtonClicked() {
    this.handlePanelCancelled();
  }

  private handlePanelCancelled() {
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
    if (this.takeoffPanelForm.valid) {
      this.committed.emit();
    }
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
