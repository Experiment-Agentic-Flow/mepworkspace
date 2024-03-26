import { Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { RemoveSystem } from '../models/remove-system';
import { SystemOptionsReturnCodes } from '../sysque-system-options/sysque-system-category-options.component';
import { Observable } from 'rxjs';
import { IRemoveSystemFacade, REMOVE_SYSTEM_FACADE_TOKEN } from '../../../../data-access/src/lib/domain/facades-models/remove-system-facade-interface';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { GlobalConstants } from '../constants/global-constants';

@Component({
  selector: 'sysque-remove-system',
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
  result: Observable<SystemOptionsReturnCodes>;
  systemState: SysqueElectricalState;
  message: string = '';

  constructor(@Inject(REMOVE_SYSTEM_FACADE_TOKEN) private removeSystemFacade: IRemoveSystemFacade) { }

  ngOnInit(): void {
    const words = this.componentTitle.split(' ');
    this.message = words[words.length - 1];
    this.removeSystemFacade.showWindow();
    this.systemState = this.removeSystemFacade.getSystemState();
    this.data.msgSystemName = this.systemState?.selectedSystem;
  }

  closeWindow() {
    this.removeSystemFacade.closeWindow();
    this.visible = false;
    this.close.emit();
  }

  remove(){
    if(this.message === 'System'){
      this.removeSystem();
    } else {
      this.removeCategory();
    }
  }

  removeSystem() {
    this.result = this.removeSystemFacade.removeSystem('OnRemoveSystemDialogClick', this.data.msgSystemName);
    if (this.result != null) {
      this.removeSystemFacade.updateSystemInfo(this.data.msgSystemName);
      localStorage.removeItem(GlobalConstants.SYSTEM_DELETED_SUCCESS);
      localStorage.setItem(GlobalConstants.SYSTEM_DELETED_SUCCESS, 'true');
      this.closeWindow();
    }
  }

  removeCategory(){}
}






