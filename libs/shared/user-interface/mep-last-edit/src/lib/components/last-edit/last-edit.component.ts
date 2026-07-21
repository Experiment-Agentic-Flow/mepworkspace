import { Component, Input, OnChanges } from '@angular/core';
import { differenceInDays, differenceInMinutes, format, isWithinInterval, subDays } from 'date-fns';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-grid-last-edit',
  templateUrl: './last-edit.component.html',
  styleUrls: ['./last-edit.component.scss'],
  standalone: false,
})
export class MEPLastEditComponent implements OnChanges {
  @Input() lastModifiedDate: Date;
  @Input() modifiedBy: string;
  timeAgo: string;
  editedBy: string;
  updateInterval: any;
  lastModified: Date;

  readonly translationBaseSelector = 'mepLastEdit';

  constructor(private translocoService: TranslocoService) {}

  ngOnChanges(): void {
    this.lastTimeEdited();
    this.updateInterval = setInterval(() => {
      this.lastTimeEdited();
    }, 60000);
  }

  ngOnDestroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }

  lastTimeEdited() {
    this.lastModified = this.lastModifiedDate ? new Date(this.lastModifiedDate) : null;
    this.editedBy = this.modifiedBy
      ? `${this.translocoService.translate(`${this.translationBaseSelector}.by`)} ${this.modifiedBy}`
      : null;

    const now = new Date();
    const diffInMinutes = differenceInMinutes(now, this.lastModified).toLocaleString();
    const diffInDays = differenceInDays(now, this.lastModified).toLocaleString();

    if (this.lastModified !== null) {
      switch (true) {
        case Number(diffInMinutes) < 60:
          this.timeAgo = `${diffInMinutes} ${this.translocoService.translate(`${this.translationBaseSelector}.minutesAgo`)}`;
          break;
        case Number(diffInDays) < 1:
          this.timeAgo = format(this.lastModified, 'h:mm a');
          break;
        case Number(diffInDays) < 2:
          this.timeAgo = `Yesterday ${format(this.lastModified, 'h:mm a')}`;
          break;
        case isWithinInterval(this.lastModified, { start: subDays(now, 7), end: now }):
          this.timeAgo = format(this.lastModified, 'EEE h:mm a');
          break;
        case now.getFullYear() === this.lastModified.getFullYear():
          this.timeAgo = format(this.lastModified, 'MMM d, h:mm a');
          break;
        default:
          this.timeAgo = format(this.lastModified, 'MMM d, yyyy, h:mm a');
      }
    } else {
      this.timeAgo = null;
    }
  }

  shouldDisplayLastEdit(): boolean {
    return this.editedBy !== null && this.lastModified !== null;
  }
}
