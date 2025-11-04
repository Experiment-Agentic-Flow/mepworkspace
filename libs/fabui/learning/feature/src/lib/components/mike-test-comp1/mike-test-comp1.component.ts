import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-mike-test-comp1',
  standalone: true,
  imports: [CommonModule],
  template: `<h2>MikeTestComp1 works!</h2>`,
  styleUrls: ['./mike-test-comp1.component.scss'],
})
export class MikeTestComp1Component {}
