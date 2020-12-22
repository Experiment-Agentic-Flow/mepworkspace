import { Injectable } from '@angular/core';
import { SystemManagerRequestController } from '../system-manager-controllers/system-manager-request.controller';

@Injectable({
  providedIn: 'root'
})
export class WindowHandlerService {
  constructor(private readonly controller: SystemManagerRequestController) {}

  closeWindow() {
    this.controller.closeWindow();
  }
}
