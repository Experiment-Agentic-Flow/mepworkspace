import { Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { RemoveSystem } from '../models/remove-system';
import { IRemoveSystemFacade, REMOVE_SYSTEM_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/remove-system-facade-interface';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { GlobalConstants } from '../constants/global-constants';

@Component({
  selector: 'hcworkspace-remove-system',
  templateUrl: './remove-system.component.html',
  styleUrls: ['./remove-system.component.scss'],
})
export class RemoveSystemComponent {
  @Input() visible: boolean;
  @Input() button: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Input() data: RemoveSystem;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  result: any;
  removeSystemName: RemoveSystem;
  storage: any;
  systemState: any;
  constructor(@Inject(REMOVE_SYSTEM_FACADE_TOKEN) private removeSystemFacade: IRemoveSystemFacade,
    @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
    this.systemState = this.removeSystemFacade.getLocalStorageItem(GlobalConstants.SYSTEM_STATE);
    this.data.msgSystemName  = (this.systemState as { selectedSystem?: string })?.selectedSystem ?? '';
  }

  closeWindow() {
    const response = this.removeSystemFacade.closeWindow();
    if (response) {
      this.visible = false;
      this.close.emit();
    }
  }

  removeSystem() {
    //TODO: Need to implement the logic for remove system
    this.result = this.removeSystemFacade.removeSystem('OnRemoveSystemDialogClick', this.data.msgSystemName);
    if (this.result != null) {
      this.removeSystemFacade.updateSystemInfo(this.data.msgSystemName);
      this.closeWindow();
    }
  }
}






