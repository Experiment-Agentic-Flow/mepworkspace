import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { AnnotationSettingsInfo } from '../../../models/annotation-settings';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';

@Component({
  selector: 'sysque-annotation-settings',
  templateUrl: './annotation-settings.component.html',
  styleUrls: ['./annotation-settings.component.scss'],
})
export class AnnottationSettingsComponent implements OnInit {
  @Input() data: AnnotationSettingsInfo;
  @Input() visible: boolean;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  alertType: string;
  warningMessage: string;
  isDiscardButtonDisabled: boolean = false;
  isApplyButtonDisabled: boolean = false;

  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.showAlert('This is a warning message', AlertType.Warning);
  }

  showAlert(message: string, alertType: string) {
    this.warningMessage = message;
    this.alertType = alertType;
  }

  hideAlert() {
    this.warningMessage = '';
  }

  apply() { }

  discard() { }

  closeWindow() {
    this.visible = false;
    this.close.emit();
  }
}
