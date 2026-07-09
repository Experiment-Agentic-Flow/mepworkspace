import { PipeTransform, Pipe } from '@angular/core';

@Pipe({ name: 'customTimeFormat', standalone: false })
export class CustomTimeFormatPipe implements PipeTransform {
  transform(seconds: number): string {
    if (!seconds) {
      return '0m';
    }

    const totalMinutes = Math.round(seconds / 60);
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const minutes = totalMinutes % 60;

    return [
      days > 0 ? `${days}d` : null,
      hours > 0 ? `${hours}h` : null,
      `${minutes}m`,
    ]
      .filter(Boolean)
      .join(' ');
  }
}