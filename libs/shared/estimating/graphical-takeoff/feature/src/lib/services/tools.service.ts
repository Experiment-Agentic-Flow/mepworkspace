import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';

@Injectable({
  providedIn: 'root',
})
export class ToolsService {
  private enableDebugTool = false;

  constructor(
    private toolsProvider: ToolsProvider,
    stateService: StateService
  ) {
    stateService.enableDebugTool$.pipe(takeUntilDestroyed()).subscribe((enableDebugTool) => {
      this.enableDebugTool = enableDebugTool;
    });
  }

  getDebugTools(): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    if (this.enableDebugTool) {
      tools.push(this.toolsProvider.debugTool);
    }

    return tools;
  }
}
