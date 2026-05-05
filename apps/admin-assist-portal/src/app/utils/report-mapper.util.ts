import { ReportResults } from "../models/admin-assist-service/responses/report-results.model";

export class ReportMapper {
  // Overload for a single class mapping (Returns T[])
  static mapResult<T>(
    report: ReportResults | null,
    RowClass: new (row: any[], map: { [key: string]: number }) => T
  ): T[];

  // Overload for multiple classes mapping (Returns [T1[], T2[], ...])
  static mapResult<T extends any[]>(
    report: ReportResults | null,
    RowClasses: { [K in keyof T]: new (row: any[], map: { [key: string]: number }) => T[K] }
  ): { [K in keyof T]: T[K][] };

  // Implementation of the report mapping logic
  static mapResult(
    report: ReportResults | null,
    classesOrClass: any
  ): any {
    if (!report?.resultSets || report.resultSets.length === 0) return [];

    const multipleSets = Array.isArray(classesOrClass);

    const mappedData = report.resultSets.map((resultSet, index) => {
      const rowClass = multipleSets ? classesOrClass[index] : classesOrClass;

      if (!rowClass) {
        console.warn(`No mapping class provided for result set index ${index}`);
        return resultSet.rows;
      }

      const fieldMap: { [key: string]: number } = {};
      resultSet.fields.forEach((field: any, index: number) => {
        fieldMap[field.name] = index;
      });

      return resultSet.rows.map((row: any[]) => new rowClass(row, fieldMap));
    });

    return (!multipleSets && mappedData.length === 1) ? mappedData[0] : mappedData;
  }
}
