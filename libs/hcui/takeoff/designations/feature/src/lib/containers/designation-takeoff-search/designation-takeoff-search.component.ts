import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'mep-designation-takeoff',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ], 
  templateUrl: './designation-takeoff-search.component.html',
  styleUrls: ['./designation-takeoff-search.component.scss'],
})
export class DesignationTakeoffSearchComponent {
 
}
