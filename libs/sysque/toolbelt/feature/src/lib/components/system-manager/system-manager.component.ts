import { Component, Inject, Input, OnInit } from '@angular/core';
import { SYSTEM_MANAGER_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { IToolbeltFacade } from '../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';

@Component({
  selector: 'system-manager',
  templateUrl: './system-manager.component.html',
  styleUrls: ['./system-manager.component.scss'],
})
export class SystemManagerComponent implements OnInit {
  alertType = AlertType.Warning;
  warningMessage = 'test message for system manager dialog';
  listDataSource: SystemManagerRowVm[] = new SystemManagerRowVm().createMocks(100);
  @Input() title: string = 'Conduit';

  constructor(@Inject(SYSTEM_MANAGER_FACADE_TOKEN) private systemManagerFacade: IToolbeltFacade) {}

  ngOnInit(): void {
    this.systemManagerFacade.showWindow();
  }

  itemRendered(e) {
    e.itemData.index = e.itemIndex;
    this.listDataSource.find((x) => x === e.itemData).index = e.itemIndex;
    const dragIcon = e.itemElement.children[1];
    dragIcon.style.visibility = 'hidden';
    e.itemElement.onmouseenter = (x) => {
      dragIcon.style.visibility = 'visible';
      e.itemData.dragButtonVisible = true
    };

    e.itemElement.onmouseleave = (x) => {
      dragIcon.style.visibility = 'hidden';
      e.itemData.dragButtonVisible = false

    };
  }

  mouseOver(e) {
    console.log('mouseover', e);
  }
}
