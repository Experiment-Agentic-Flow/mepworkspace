import { Component, OnInit } from '@angular/core';
import { CanvasCommand, CANVAS_CALLBACK, CanvasCommandRequest, COMMAND, ToolsService } from '@hcworkspace/canvas';

@Component({
  selector: 'hcworkspace-symbol-points',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit {

  activeCommand: CanvasCommand = null;
  activeUserSettings = null;
  appSettings = null;
  activeAnnotations = null;
  activeDrawing = null;
  currentRotation = 0;
  contextInfo = null;
  displayContext = false;
  contextPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };
  loading = false;
  activeRun: any;

  constructor(private toolsService: ToolsService) { }

  ngOnInit() {
  }

    // canvas component Output() event handlers
    onDataChanged(event: any) {
      if (event && event.action !== null) {

        switch (event.action) {
          case 'save':

            break;
          case 'delete':

            break;
          default:
            console.log('Invalid data action');
        }
      }
    }

    onInputRequired(event: any) { }

    onNotifyUser(event: any) {
      if (!event) return;

      switch (event.name) {
        case CANVAS_CALLBACK.openContextMenuCallBack:
          this.openContextMenu(event.data);
          break;
        case CANVAS_CALLBACK.closeContextMenuCallBack:
          this.closeContextMenu();
          break;
        case CANVAS_CALLBACK.toolChangedCallBack:
          this.handleToolChanged(event);
          break;
        case CANVAS_CALLBACK.cancelRunCallBack:
          //notify('Run cancelled', 'info', 2000);
          break;
        case CANVAS_CALLBACK.startLoadScreenCallBack:
          this.loading = true;
          console.log('loading started');
          break;
        case CANVAS_CALLBACK.completeLoadScreenCallBack:
          this.loading = false;
          console.log('loading ended');
          break;
        case CANVAS_CALLBACK.getCurrentRunCallBack:
          this.activeRun = event.data.currentRun;
          break;
        default:
          console.log('No handler for canvas notify callback: ' + event.name);
          break;
      }
    }

    handleToolChanged(event) {
      //placeholder
    }


    openContextMenu(event) {
      this.contextInfo = event.contextInfo;
      this.contextPosition.left = event.contextInfo.clickPoint.x + 'px';
      this.contextPosition.top = event.contextInfo.clickPoint.y + 'px';
      this.displayContext = true;
    }

    closeContextMenu() {
      this.displayContext = false;
    }

    onContextMenuEvent(request: CanvasCommandRequest) {
      this.processCommandRequest(request);
    }

    processCommandRequest(request: CanvasCommandRequest) {
      let command = null;

      switch (request.command) {
        case COMMAND.startRun:
          command = this.toolsService.buildAddTakeoffCommand(request.commandArgs);

          break;
        case COMMAND.endRun:
          command = this.toolsService.buildEndTakeoffCommand();

          break;
        case COMMAND.cancelRun:
          command = this.toolsService.buildCancelTakeoffCommand();

          break;
        case COMMAND.deleteByTakeoffId:
          command = this.toolsService.buildDeleteTakeoffCommand(request.commandArgs);
          break;
        default:
          console.log('No handler for ticksheet canvas event' + request.command);
          break;
      }

      if (command)
        this.setActiveCommand(command, request.message);

    }

    setActiveCommand(command: CanvasCommand, message) {

      if(!command){
        return;
      }
      if (message) command.instructions = message;

      this.activeCommand = command;

    }
}
