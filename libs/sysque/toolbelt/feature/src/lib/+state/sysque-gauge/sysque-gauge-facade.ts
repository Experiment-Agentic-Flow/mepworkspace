import { Injectable } from '@angular/core';
import { ISysQueGaugeFacade } from '../../../../../data-access/src/lib/domain/facades-models/sysque-gauge-facade-interface';
import { SysQueGaugeService } from '../../../../../utils/src/lib/sysque-backend/sysque-gauge-service';
import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { SysQueGaugeReceiveController } from '../../receive-controllers/sysque-gauge-receive-controller';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
@Injectable({
  providedIn: 'root',
})
export class SysQueGaugeFacade implements ISysQueGaugeFacade {
  constructor(
    public gaugeService: SysQueGaugeService,
    public localStorageService: LocalStorageService,
    private readonly receiveMessageHandler: ReceiveMessageHandler,
  ) {
    this.receiveMessageHandler.registerController(new SysQueGaugeReceiveController(this.localStorageService));
  }
  
  updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateStorage(key, value);
  }
  async applyGaugeValue(): Promise<Item[]> {
    return await this.gaugeService.applyGaugeValue();
  }
  updateSystemState(state: SysqueElectricalState): void {
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
  }
  public getSystemState(): SysqueElectricalState {
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  }
  rotateSysQueConnect(angle: string): void {
    this.gaugeService.rotateSysQueConnect(angle);
  }

  initializeSysQueGauge(): void {
    this.gaugeService.initializeSysQueGauge();
  }
}
