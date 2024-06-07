import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'manage-typicals',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './manage-typicals.component.html',
  styleUrl: './manage-typicals.component.scss',
})
export class ManageTypicalsComponent {}
