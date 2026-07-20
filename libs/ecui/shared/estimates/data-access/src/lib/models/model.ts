export class EstimateError {
  type: string;
  message: string;

  constructor(_type: string, _message: string) {
    this.message = _message;
    this.type = _type;
  }
}
