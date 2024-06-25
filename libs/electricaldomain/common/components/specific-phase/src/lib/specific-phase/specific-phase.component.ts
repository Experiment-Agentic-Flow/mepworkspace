import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-specific-phase',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './specific-phase.component.html',
  styleUrl: './specific-phase.component.scss',
})
export class SpecificPhaseComponent {}
