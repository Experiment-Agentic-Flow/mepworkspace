
export class DateHandler {
  constructor() {}

  public async GetDate(days?) {
    let date = new Date();
    days == null ? date.setDate(date.getDate()) : date.setDate(date.getDate() + days);
    return date.toLocaleDateString('en', { month: '2-digit', day: '2-digit', year: 'numeric' });
  }
}
