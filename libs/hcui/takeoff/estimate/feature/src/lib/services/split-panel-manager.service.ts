import { Injectable } from '@angular/core';
import { SplitComponent } from 'angular-split';

@Injectable({
  providedIn: 'root'
})
export class SplitPanelManagerService {
  private defaultSizes = [50, 50];
  private maximizedSizes = [0, 100];
  
  togglePanelMaximize(
    splitInstance: SplitComponent, 
    isMaximized: boolean, 
    originalSizes: number[]
  ): boolean {
    const newIsMaximized = !isMaximized;
    
    if (splitInstance) {
      if (newIsMaximized) {
        splitInstance.setVisibleAreaSizes(this.maximizedSizes);
      } else {
        splitInstance.setVisibleAreaSizes(originalSizes);
      }
    }
    
    return newIsMaximized;
  }
  
  getDefaultSizes(): number[] {
    return [...this.defaultSizes];
  }
  
  getMaximizedSizes(): number[] {
    return [...this.maximizedSizes];
  }
}
