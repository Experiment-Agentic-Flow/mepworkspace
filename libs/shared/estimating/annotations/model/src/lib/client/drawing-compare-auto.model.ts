export interface GetMatrixAutomaticRequest {
  image1: string;
  image2: string;
  features: number;
  percent: number;
  matrix?: string;
  rotation: number;
}
