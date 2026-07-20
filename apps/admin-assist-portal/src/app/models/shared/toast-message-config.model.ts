export class ToastMessageConfig {
  delay: number = 3000;
  position: string = 'bottom-center';
  type: string;
  message: string;

  constructor(message: string, type: string, delay?: number, position?: string) {
    this.message = message;
    this.type = type;
    this.delay = delay ?? this.delay;
    this.position = position ?? this.position;
  }
}
