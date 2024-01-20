import { Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { RemoveSystem } from '../models/remove-system';
import { IRemoveSystemFacade, REMOVE_SYSTEM_FACADE_TOKEN } from 'libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/remove-system-facade-interface';
import { IToolbeltFacade, TOOLBELT_FACADE_TOKEN } from '@hcworkspace/sysque/toolbelt/data-access';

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
  isCreatretButtonDisabled: boolean = true;
  systemName: string = '';
  result: any;
  removeSystemName: RemoveSystem;
  constructor(@Inject(REMOVE_SYSTEM_FACADE_TOKEN) private removeSystemFacade: IRemoveSystemFacade,
    @Inject(TOOLBELT_FACADE_TOKEN) private toolbeltFacade: IToolbeltFacade) { }

  ngOnInit(): void {
    this.toolbeltFacade.showWindow();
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
      this.closeWindow();
    }
  }
}






