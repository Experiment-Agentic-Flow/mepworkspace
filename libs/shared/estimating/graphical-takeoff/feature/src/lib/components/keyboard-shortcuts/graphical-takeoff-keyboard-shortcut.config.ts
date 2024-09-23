import { Injectable } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { map } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { KeyboardShortcutData } from './keyboard-shortcuts.component';

@Injectable({
  providedIn: 'root',
})
export class GraphicalTakeoffKeyboardShortcutConfig {
  private readonly combos$ = this.stateService.keyboardShortcuts$;

  private readonly previousDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectPreviousDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.previousDrawing)),
    description: this.translocoService.translate('takeoff.footer.previousDrawing'),
  };

  private readonly nextDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectNextDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.nextDrawing)),
    description: this.translocoService.translate('takeoff.footer.nextDrawing'),
  };

  private readonly previouslySelectedDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectPreviouslySelectedDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.previouslySelectedDrawing)),
    description: this.translocoService.translate('takeoff.footer.previouslySelectedDrawing'),
  };

  private readonly nextSelectedDrawing: KeyboardShortcutData = {
    callback: () => {
      this.drawingsApi.selectNextSelectedDrawing();
    },
    combo$: this.combos$.pipe(map((combos) => combos.nextSelectedDrawing)),
    description: this.translocoService.translate('takeoff.footer.nextSelectedDrawing'),
  };

  private readonly openLayerSelector: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.openLayerSelector();
    },
    combo$: this.combos$.pipe(map((combos) => combos.setActiveLayer)),
    description: this.translocoService.translate('takeoff.footer.setActiveLayer'),
  };

  private readonly openStyleSelector: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.openStyleSelector();
    },
    combo$: this.combos$.pipe(map((combos) => combos.setActiveStyle)),
    description: this.translocoService.translate('takeoff.footer.setActiveStyle'),
  };

  private readonly autoCountSearch: KeyboardShortcutData = {
    callback: () => {
      this.autocountApi.drawPrimarySearch();
    },
    combo$: this.combos$.pipe(map((combos) => combos.search)),
    description: this.translocoService.translate('takeoff.footer.autoCountSearch'),
  };

  private readonly addToRun: KeyboardShortcutData = {
    callback: () => {
      this.sharedGraphicalTakeoffFacade.activateAddToRunTool();
    },
    combo$: this.combos$.pipe(map((combos) => combos.addToRun)),
    description: this.translocoService.translate('takeoff.footer.addToRun'),
  };

  constructor(
    private autocountApi: AutocountApi,
    private drawingsApi: DrawingsApi,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  /**
   * @returns data for keyboard shortcuts which are not otherwise registered from an equivalent toolbar button
   */
  getKeyboardShortcuts(options: { detachedMode: boolean } = { detachedMode: false }): KeyboardShortcutData[] {
    const keyboardShortcuts = [];

    !options.detachedMode && keyboardShortcuts.push(this.previousDrawing);
    !options.detachedMode && keyboardShortcuts.push(this.nextDrawing);
    !options.detachedMode && keyboardShortcuts.push(this.previouslySelectedDrawing);
    !options.detachedMode && keyboardShortcuts.push(this.nextSelectedDrawing);
    !options.detachedMode && keyboardShortcuts.push(this.openLayerSelector);
    !options.detachedMode && keyboardShortcuts.push(this.openStyleSelector);
    !options.detachedMode && keyboardShortcuts.push(this.autoCountSearch);

    keyboardShortcuts.push(this.addToRun);

    return keyboardShortcuts;
  }
}
