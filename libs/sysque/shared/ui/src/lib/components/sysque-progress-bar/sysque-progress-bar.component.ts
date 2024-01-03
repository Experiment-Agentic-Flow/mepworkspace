import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Component({
  selector: 'sysque-progress-bar',
  templateUrl: './sysque-progress-bar.component.html',
  styleUrls: ['./sysque-progress-bar.component.scss'],
})
export class SysqueProgressBarComponent {
  @Input() actionName: string;
  @Input() actionText: string;
  @Input() value: string;

//  @ViewChild('sysqueProgressBar', { static: false }) myElementRef: ElementRef;
  constructor() {}
  // ngAfterViewInit(): void {
  //   const shadowRoot = this.myElementRef.nativeElement.shadowRoot;
  //   const style = this.renderer.createElement('style');
  //   style.textContent = `height: 0.1rem`;
  //   if (shadowRoot) {
  //     const observer = new MutationObserver((mutationsList) => {
  //       // Handle changes in the shadow DOM content here
  //       console.log('Shadow DOM content changed:', mutationsList);

  //       const shadowChild = shadowRoot.querySelectorAll('*')[0];
  //       const secondShadowChild = shadowRoot.querySelectorAll('*')[1];

  //       if (shadowChild) {
  //         shadowChild.classList.remove('compact');
  //         this.renderer.setStyle(shadowChild, 'height', '0.1rem');

  //         if (secondShadowChild) {
  //           secondShadowChild.classList.remove('default-color');
  //           this.renderer.setStyle(secondShadowChild, 'background-color', '#005FB8');
  //           this.renderer.setStyle(secondShadowChild, 'color', '#005FB8');
  //         }
  //       }
  //     });

  //     // Start observing changes in the shadow DOM
  //     observer.observe(shadowRoot, { childList: true, subtree: true });
  //   }
  //   console.log('hello');
  // }

  format() {
    return '';
  }
  handleComplete(){
    console.log("complete");
    
  }
}
