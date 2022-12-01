import {
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { SharedTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { distinctUntilChanged } from 'rxjs/operators';


@Component({
  selector: 'mep-shared-takeoff-panel',
  templateUrl: './shared-takeoff-panel.component.html',
  styleUrls: ['./shared-takeoff-panel.component.scss'],
})
export class SharedTakeoffPanelComponent implements OnInit {
  

  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;

  isOpen = false;
  
  constructor(private sharedTakeoffPanelFacade: SharedTakeoffPanelFacade ) {
   
  }

  ngOnInit(): void {
    // Panel Open/Close
    this.toggleVisibilityOnOpenChange();
  }

  onPanelCloseClicked() {
    this.closePanel();
  }

  private closePanel() {
    this.showBusy = false;
    this.isOpen = false;
  }

  private toggleVisibilityOnOpenChange() {
    this.sharedTakeoffPanelFacade.isTakeoffPanelOpen$.pipe(distinctUntilChanged()).subscribe((isOpen) => {
      this.isOpen = isOpen;
    });
  }

  onCommit() {}

  onCancelButtonClicked() {
    
  }

  
}