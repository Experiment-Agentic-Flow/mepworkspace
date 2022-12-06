import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { distinctUntilChanged } from 'rxjs/operators';


@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
})
export class TakeoffPanelComponent implements OnInit {
  

  @Input() panelHeight: string = 'calc(100vh - 86px)';
  @Input() panelWidth: string = "382";
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() title: string = '';
  @Output() cancelClicked = new EventEmitter<void>();

  isOpen = false;
  
  constructor(private sharedTakeoffPanelFacade: TakeoffPanelFacade ) {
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