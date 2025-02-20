import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@ngneat/dialog';

@Component({
  selector: 'mep-save-template',
  templateUrl: './save-template.component.html',
  styleUrl: './save-template.component.scss',
  standalone: false
})
export class SaveTemplateComponent {
  templateName: string;

  constructor(private dialogRef: DialogRef) {}

  onCancel() {
    this.dialogRef.close();
  }

  onSave() {
    this.dialogRef.close(this.templateName);
  }
}
