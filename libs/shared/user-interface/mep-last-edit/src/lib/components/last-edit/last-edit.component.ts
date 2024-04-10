import { Component, Input, OnChanges } from '@angular/core';
import { differenceInDays, differenceInMinutes, format, isWithinInterval, subDays } from 'date-fns';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-grid-last-edit',
  templateUrl: './last-edit.component.html',
  styleUrls: ['./last-edit.component.scss'],
})
export class MEPLastEditComponent implements OnChanges {
  @Input() lastModifiedDate: Date;
  @Input() modifiedBy: string;
  timeAgo = '';
  editedBy: string;
  updateInterval: any;

  readonly translationBaseSelector = 'mepLastEdit';

  constructor(private translocoService: TranslocoService) { }

  ngOnChanges(): void {
    this.lastTimeEdited();
    this.updateInterval = setInterval(() => {
      this.lastTimeEdited();
    }, 60000)
  }

  ngOnDestroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  lastTimeEdited() {
    const lastModified = this.lastModifiedDate ? new Date(this.lastModifiedDate) : null;
    this.editedBy = this.modifiedBy ? `${this.translocoService.translate(`${this.translationBaseSelector}.by`)} ${this.modifiedBy}` : '';

    const now = new Date();
    const diffInMinutes = differenceInMinutes(now, lastModified).toLocaleString();
    const diffInDays = differenceInDays(now, lastModified).toLocaleString();

    if (lastModified !== null) {
      switch (true) {
        case Number(diffInMinutes) < 60:
          this.timeAgo = `${diffInMinutes} ${this.translocoService.translate(`${this.translationBaseSelector}.minutesAgo`)}`;
          break;
        case Number(diffInDays) < 1:
          this.timeAgo = format(lastModified, 'h:mm a');
          break;
        case Number(diffInDays) < 2:
          this.timeAgo = `Yesterday ${format(lastModified, 'h:mm a')}`;
          break;
        case isWithinInterval(lastModified, { start: subDays(now, 7), end: now }):
          this.timeAgo = format(lastModified, 'EEE h:mm a');
          break;
        case now.getFullYear() === lastModified.getFullYear():
          this.timeAgo = format(lastModified, 'MMM d, h:mm a');
          break;
        default:
          this.timeAgo = format(lastModified, 'MMM d, yyyy, h:mm a');
      }
    } else {
      this.timeAgo = '-';
    }
  }

  shouldDisplayLastEdit(): boolean {
    return this.lastModifiedDate !== null &&
      this.modifiedBy !== null;
  }
}