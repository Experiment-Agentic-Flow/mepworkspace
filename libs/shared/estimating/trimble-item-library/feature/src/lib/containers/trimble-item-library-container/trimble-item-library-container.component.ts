import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TrimbleItemLibraryComponent } from '../../components/trimble-item-library/trimble-item-library.component';

@Component({
  selector: 'mep-trimble-item-library-container',
  standalone: true,
  imports: [CommonModule, TrimbleItemLibraryComponent],
  templateUrl: './trimble-item-library-container.component.html',
  styleUrl: './trimble-item-library-container.component.scss',
})
export class TrimbleItemLibraryContainerComponent { }
