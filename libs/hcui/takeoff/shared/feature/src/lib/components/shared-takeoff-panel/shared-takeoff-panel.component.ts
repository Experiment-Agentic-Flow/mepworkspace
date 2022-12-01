import {
  Component,
  Input,
  OnInit,
} from '@angular/core';


@Component({
  selector: 'mep-shared-takeoff-panel',
  templateUrl: './shared-takeoff-panel.component.html',
  styleUrls: ['./shared-takeoff-panel.component.scss'],
})
export class SharedTakeoffPanelComponent implements OnInit {
  
  @Input() isOpen: boolean = true;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  
  constructor( ) {
   
  }

  ngOnInit(): void {
   
  }

  onPanelCloseClicked() {
    this.closePanel();
  }

  private closePanel() {
    this.showBusy = false;
    this.isOpen = false;

    // ! Dispatch action so that an event is published allowing consumers to subscribe to it via an action stream
    // ! This approach avoids using a traditional event handler that would need to be bubbled through the component heirachy
    //this.isOpenChange.emit(this.isOpen);
    //this.sharedTakeoffPanelFacade.takeoffPanelClosed();
  }

  onCommit() {}

  onCancelButtonClicked() {
    
  }

  
}