import { Pipe, PipeTransform } from '@angular/core';
import { TDateISODate, TDateISOTime, TDateISODateTime } from '@hcworkspace/fabui/shared/common/models';

@Pipe({
  name: 'formatDateTime',
  standalone: true,
})
export class FormatDateTimePipe implements PipeTransform {
  private readonly isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
  private readonly isoTimePattern = /^\d{2}:\d{2}:\d{2}\.\d{3}$/;
  private readonly isoDateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

  private isISODate(value: string): value is TDateISODate {
    if (!this.isoDatePattern.test(value)) {
      return false;
    }
    const [year, month, day] = value.split('-').map((part) => Number(part));
    const date = new Date(year, month - 1, day);
    return (
      !Number.isNaN(date.valueOf()) &&
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }

  private isISOTime(value: string): value is TDateISOTime {
    if (!this.isoTimePattern.test(value)) {
      return false;
    }
    const [timePart, msPart] = value.split('.');
    const [hours, minutes, seconds] = timePart.split(':').map((part) => Number(part));
    const milliseconds = Number(msPart);
    return (
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59 &&
      seconds >= 0 &&
      seconds <= 59 &&
      milliseconds >= 0 &&
      milliseconds <= 999
    );
  }

  private isISODateTime(value: string): value is TDateISODateTime {
    if (!this.isoDateTimePattern.test(value)) {
      return false;
    }
    const date = new Date(value);
    const normalized = this.normalizeISODateTime(value);
    return !Number.isNaN(date.valueOf()) && normalized !== null && date.toISOString() === normalized;
  }

  private normalizeISODateTime(value: string): string | null {
    if (!this.isoDateTimePattern.test(value)) {
      return null;
    }

    const withoutZ = value.slice(0, -1);
    const [dateTimePart, fractionalPart] = withoutZ.split('.');

    if (!fractionalPart) {
      return `${dateTimePart}.000Z`;
    }

    if (fractionalPart.length > 3) {
      return null;
    }

    const paddedFractional = fractionalPart.padEnd(3, '0');
    return `${dateTimePart}.${paddedFractional}Z`;
  }

  private isoToDate(value: TDateISODate | TDateISODateTime): string {
    if (this.isISODate(value)) {
      const [year, month, day] = value.split('-').map((part) => Number(part));
      return new Date(year, month - 1, day).toLocaleDateString();
    }

    if (this.isISODateTime(value)) {
      return new Date(value).toLocaleDateString();
    }

    return '';
  }

  private isoToTime(value: TDateISOTime | TDateISODateTime): string {
    if (this.isISOTime(value)) {
      const [timePart, msPart] = value.split('.');
      const [hours, minutes, seconds] = timePart.split(':').map((part) => Number(part));
      const milliseconds = Number(msPart);
      return new Date(1970, 0, 1, hours, minutes, seconds, milliseconds).toLocaleTimeString();
    }

    if (this.isISODateTime(value)) {
      return new Date(value).toLocaleTimeString();
    }

    return '';
  }

  private isoToDateTime(value: TDateISODate | TDateISOTime | TDateISODateTime): string {
    if (this.isISODateTime(value)) {
      return new Date(value).toLocaleString();
    }

    if (this.isISODate(value)) {
      const [year, month, day] = value.split('-').map((part) => Number(part));
      return new Date(year, month - 1, day).toLocaleString();
    }

    if (this.isISOTime(value)) {
      const [timePart, msPart] = value.split('.');
      const [hours, minutes, seconds] = timePart.split(':').map((part) => Number(part));
      const milliseconds = Number(msPart);
      return new Date(1970, 0, 1, hours, minutes, seconds, milliseconds).toLocaleString();
    }

    return '';
  }

  transform(
    value: TDateISODate | TDateISOTime | TDateISODateTime | string | null | undefined,
    option: 'date' | 'time' | 'datetime'
  ): string {
    if (!value || (!this.isISODate(value) && !this.isISOTime(value) && !this.isISODateTime(value))) {
      return '';
    }

    if (option === 'date') {
      if (this.isISODate(value) || this.isISODateTime(value)) {
        return this.isoToDate(value);
      }

      return '';
    }

    if (option === 'time') {
      if (this.isISOTime(value) || this.isISODateTime(value)) {
        return this.isoToTime(value);
      }

      return '';
    }

    return this.isoToDateTime(value);
  }
}
