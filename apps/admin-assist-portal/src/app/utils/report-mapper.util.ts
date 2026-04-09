import { ReportResults } from "../models/admin-assist-service/responses/report-results.model";

export function mapReportResult<T>(
  report: ReportResults | null,
  RowClass: new (row: any[], map: { [key: string]: number }) => T
): T[];

export function mapReportResult<T extends any[]>(
  report: ReportResults | null,
  RowClasses: { [K in keyof T]: new (row: any[], map: { [key: string]: number }) => T[K] }
): { [K in keyof T]: T[K][] };

export function mapReportResult(
  report: ReportResults | null,
  classesOrClass: any
): any {
  if (!report?.resultSets || report.resultSets.length === 0) return [];

  const isMulti = Array.isArray(classesOrClass);

  const mappedData = report.resultSets.map((resultSet, index) => {
    const RowClass = isMulti ? classesOrClass[index] : classesOrClass;

    if (!RowClass) {
      console.warn(`No mapping class provided for result set index ${index}`);
      return resultSet.rows;
    }

    const fieldMap: { [key: string]: number } = {};
    resultSet.fields.forEach((field: any, index: number) => {
      fieldMap[field.name] = index;
    });

    return resultSet.rows.map((row: any[]) => new RowClass(row, fieldMap));
  });

  return (!isMulti && mappedData.length === 1) ? mappedData[0] : mappedData;
}