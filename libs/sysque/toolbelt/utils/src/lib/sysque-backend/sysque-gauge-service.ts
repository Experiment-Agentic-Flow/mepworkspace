import { Injectable } from "@angular/core";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

@Injectable({
    providedIn: 'root',
  })
  
  /**
   * Represents a service for handling project data events.
   */
  export class SysQueGaugeService{
  applyGaugeValue() : Promise<Item[]> {
    return this.messageHandler.sendRequestAsync("ApplyGaugeValue");
  }
    rotateSysQueConnect(angle: string) {
    this.messageHandler.sendRequestAsync("RotateSysQueConnect",[angle]);
  }
  initializeSysQueGauge() {
   this.messageHandler.sendRequestAsync("InitializeSysQueGauge");
  }
    constructor(public messageHandler: DotNetRequestMessageService) {}


  }
