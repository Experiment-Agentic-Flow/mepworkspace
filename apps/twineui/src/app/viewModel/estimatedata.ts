export class EstimateDataVM {
  id: string;
  name: string;

  // TODO: Remove when done sample lib
  static sampleId = "12345";
  get isSample(){return this.id == EstimateDataVM.sampleId}
}