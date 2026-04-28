import { Injectable } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { KeyboardShortcutTriggerOption } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, firstValueFrom, map } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { KeyboardShortcutData } from './keyboard-shortcuts.component';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffKeyboardShortcutConfig {
  private readonly combos$ = this.stateService.keyboardShortcuts$;

  readonly copy: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.copy();
    },
    combo$: this.combos$.pipe(map((combos) => combos.copy.key)),
    description: this.translocoService.translate(this.translatePath('copy')),
  };

  readonly paste: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.paste();
    },
    combo$: this.combos$.pipe(map((combos) => combos.paste.key)),
    description: this.translocoService.translate(this.translatePath('paste')),
  };

  readonly undo: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.undoInRun();
    },
    combo$: this.combos$.pipe(map((combos) => combos.undo.key)),
    description: this.translocoService.translate(this.translatePath('undo')),
  };

  readonly previousDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectPreviousDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.previousDrawing.key)),
    description: this.translocoService.translate(this.translatePath('previousDrawing')),
  };

  readonly nextDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectNextDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.nextDrawing.key)),
    description: this.translocoService.translate(this.translatePath('nextDrawing')),
  };

  readonly previouslySelectedDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectPreviouslySelectedDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.previouslySelectedDrawing.key)),
    description: this.translocoService.translate(this.translatePath('previouslySelectedDrawing')),
  };

  readonly nextSelectedDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectNextSelectedDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.nextSelectedDrawing.key)),
    description: this.translocoService.translate(this.translatePath('nextSelectedDrawing')),
  };

  readonly openLayerSelector: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.openLayerSelector();
    },
    combo$: this.combos$.pipe(map((combos) => combos.setActiveLayer.key)),
    description: this.translocoService.translate(this.translatePath('setActiveLayer')),
  };

  readonly openStyleSelector: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.openStyleSelector();
    },
    combo$: this.combos$.pipe(map((combos) => combos.setActiveStyle.key)),
    description: this.translocoService.translate(this.translatePath('setActiveStyle')),
  };

  readonly autoCountSearch: KeyboardShortcutData = {
    callback: () => {
      this.autocountApi.drawPrimarySearch();
    },
    combo$: this.combos$.pipe(map((combos) => combos.search.key)),
    description: this.translocoService.translate(this.translatePath('autoCountSearch')),
  };

  readonly addToRun: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.activateAddToRunTool();
    },
    combo$: this.combos$.pipe(map((combos) => combos.addToRun.key)),
    description: this.translocoService.translate(this.translatePath('addToRun')),
  };

  readonly uncount: KeyboardShortcutData = {
    callback: async () => {
      const triggerOption = (await firstValueFrom(this.combos$.pipe(map((combos) => combos.uncount)))).triggerOption;
      if (triggerOption === KeyboardShortcutTriggerOption.hold) {
        this.sharedGraphicalTakeoffFacade.overrideUncountAnnotation();
      } else {
        this.sharedGraphicalTakeoffFacade.toggleUncountAnnotation();
      }
    },
    combo$: this.combos$.pipe(map((combos) => combos.uncount.key)),
    description: this.translocoService.translate(this.translatePath('uncount')),
  };

  readonly disconnect: KeyboardShortcutData = {
    callback: async () => {
      const triggerOption = (await firstValueFrom(this.combos$.pipe(map((combos) => combos.disconnect)))).triggerOption;
      if (triggerOption === KeyboardShortcutTriggerOption.hold) {
        this.sharedGraphicalTakeoffFacade.overrideDisconnect();
      } else {
        this.sharedGraphicalTakeoffFacade.toggleDisconnect();
      }
    },
    combo$: this.combos$.pipe(map((combos) => combos.disconnect.key)),
    description: this.translocoService.translate(this.translatePath('disconnect')),
  };

  readonly togglePolarOverride: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.togglePolarOverride();
    },
    combo$: this.combos$.pipe(map((combos) => combos.polar.key)),
    description: this.translocoService.translate(this.translatePath('activatePolarMode')),
  };

  readonly cancelRun: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.cancelRun(false);
    },
    combo$: this.combos$.pipe(map((combos) => combos.cancelRun.key)),
    description: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.cancelRun'),
  };

  readonly toggleAddersAndElevations: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.toggleAddersAndElevations();
    },
    combo$: this.combos$.pipe(map((combos) => combos.toggleAddersAndElevations.key)),
    description: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.toggleAddersAndElevations'),
  };

  readonly manualRenameDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.setRenameDrawingContext('manual');
    },
    combo$: this.combos$.pipe(map((combos) => combos.renameDrawing.key)),
    description: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.renameDrawing'),
  };

  readonly toggleSearchText: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.toggleSearchText();
    },
    combo$: this.combos$.pipe(map((combos) => combos.textSearch?.key)),
    description: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.searchText'),
    allowIn: ['INPUT'],
  };

  constructor(
    private autocountApi: AutocountApi,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private toolHotkeyService: ToolHotkeyService,
    private translocoService: TranslocoService
  ) {}

  combineKeyboardShortcuts(keyboardShortcuts: KeyboardShortcutData[]): KeyboardShortcutData {
    return {
      callback: () => {
        keyboardShortcuts.forEach((shortcut) => shortcut.callback());
      },
      combo$: combineLatest(keyboardShortcuts.map((shortcut) => shortcut.combo$)).pipe(
        map((shortcuts) => this.toolHotkeyService.buildHotkeyBindingFromMultipleBindings(shortcuts))
      ),
      description: keyboardShortcuts.map((shortcut) => shortcut.description).join(' + '),
    };
  }

  private translatePath(translationName: string) {
    return `sharedGraphicalTakeoffFeature.takeoff.${translationName}`;
  }
}
