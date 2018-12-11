import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';

@Component({
  selector: 'mep-drawings-list-item',
  templateUrl: './drawing-list-item.component.html',
  styleUrls: ['./drawing-list-item.component.scss']
})
export class DrawingListItemComponent {

  constructor(private drawingsFacade: DrawingsFacade) { }
  @Output() previewDrawing = new EventEmitter<DrawingListModel>(); 
  @Output() beginEdit = new EventEmitter<DrawingListModel>(); 
  @Output() cancelEdit = new EventEmitter<DrawingListModel>(); 
  @Output() acceptEdit = new EventEmitter<DrawingListModel>();
  @Output() deleteDrawing = new EventEmitter<string>();
  
  @Input() drawing: DrawingListModel;
  @Input() isEditing: boolean;
}
