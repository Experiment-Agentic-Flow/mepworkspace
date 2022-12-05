import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { SharedTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { distinctUntilChanged } from 'rxjs/operators';


@Component({
  selector: 'mep-shared-takeoff-panel',
  templateUrl: './shared-takeoff-panel.component.html',
  styleUrls: ['./shared-takeoff-panel.component.scss'],
})
export class SharedTakeoffPanelComponent implements OnInit {
  

  @Input() panelHeight: string = 'calc(100vh - 86px)';
  @Input() panelWidth: string = "382";
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() title: string = '';
  @Output() cancelClicked = new EventEmitter<void>();

  isOpen = false;
  
  constructor(private sharedTakeoffPanelFacade: SharedTakeoffPanelFacade ) {
    //State should be set to panel closed when first initialised
    this.sharedTakeoffPanelFacade.takeoffPanelClosed();
  }

  ngOnInit(): void {
    // Panel Open/Close
    this.toggleVisibilityOnOpenChange();
  }

  onPanelCloseClicked() {
    this.closePanel();
  }

  onCancelButtonClicked(){
    this.closePanel();
    this.cancelClicked.emit();
  }

  private closePanel() {
    this.showBusy = false;
    this.isOpen = false;
    
    // ! Dispatch action so that an event is published allowing consumers to subscribe to it via an action stream
    // ! This approach avoids using a traditional event handler that would need to be bubbled through the component heirachy
    //eg this.isOpenChange.emit(this.isOpen);
    this.sharedTakeoffPanelFacade.takeoffPanelClosed();
  }

  private toggleVisibilityOnOpenChange() {
    this.sharedTakeoffPanelFacade.isTakeoffPanelOpen$.pipe(distinctUntilChanged()).subscribe((isOpen) => {
      this.isOpen = isOpen;
    });
  }

  onCommit() {}
  
}