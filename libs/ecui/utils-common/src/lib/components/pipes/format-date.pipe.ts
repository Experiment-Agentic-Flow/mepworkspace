import { Pipe, PipeTransform } from "@angular/core";
import { FieldFormatDateMode } from "../field/fieldformat";
import { FormatParse } from "../localization/formatparse";

@Pipe({
  name: 'formatDate',
  pure: false,
  standalone: false
})
export class FormatDatePipe implements PipeTransform {
  transform(date: Date, format: string = FieldFormatDateMode.DefaultDateAndTime): string {
    return FormatParse.getFormattedDateText(date, format);  
  }
}
