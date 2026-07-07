import { PipeTransform, Pipe } from '@angular/core';
import * as dayjs from 'dayjs';
import * as durationImport from 'dayjs/plugin/duration';

const duration = (durationImport as any).default ?? (durationImport as any);

dayjs.extend(duration);

@Pipe({ name: 'customTimeFormat', standalone: false })
export class CustomTimeFormatPipe implements PipeTransform {
  transform(seconds: number): string {
    const time = dayjs.duration(seconds, 'seconds');
    const days = Math.floor(time.asDays());
    const hours = time.hours();

    let minutes = Math.round((time.seconds() + time.minutes() * 60) / 60);
    let displayHours = hours;
    let displayDays = days;

    if (minutes === 60) {
      minutes = 0;
      displayHours++;

      if (displayHours === 24) {
        displayHours = 0;
        displayDays++;
      }
    }

    return [
      displayDays > 0 ? `${displayDays}d` : null,
      displayHours > 0 ? `${displayHours}h` : null,
      `${minutes}m`,
    ]
      .filter(Boolean)
      .join(' ');
  }
}