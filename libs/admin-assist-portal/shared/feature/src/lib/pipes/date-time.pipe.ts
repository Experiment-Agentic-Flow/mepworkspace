import { PipeTransform, Pipe } from '@angular/core';
import * as dayjs from 'dayjs';
import * as duration from 'dayjs/plugin/duration';

dayjs.extend(duration as any);

@Pipe({ name: 'customTimeFormat', standalone: false })
export class CustomTimeFormatPipe implements PipeTransform {
  transform(seconds: number): string {
    const time = dayjs.duration(seconds, "seconds");
    
    const days = Math.floor(time.asDays());
    const hours = time.hours();
    const minutes = time.minutes();
    
    return [
      days > 0 ? `${days}d` : null,
      hours > 0 ? `${hours}h` : null,
      minutes > 0 ? `${minutes}m` : `0m`,
    ].filter(Boolean).join(" ");
  }
}