export class WaitingTextLogic {
    public waiting: boolean;
    public _dotDotDot: string;
    private _intervalId: number;
    private _messageBase: string;
    public message: string;
    public intervalMilli: number;

    constructor(_messageBase: string) {
        this.setBaseMessage(_messageBase);
        this._dotDotDot = "";
        this.waiting = false;
        this.message = this._messageBase + this._dotDotDot;
        this.intervalMilli = 750;
    }

    public setBaseMessage(message: string) {
      if ( ! message)
        message = "";
      if (message.endsWith("..."))
          message = message.substring(0, message.length-3);

      this._messageBase = message;
    }

    public start(delayedDisplay: number = 0) {
        this._dotDotDot = "";
        window.setTimeout(() => {
            this.waiting = true;
            this._intervalId = window.setInterval(() => {
                if (this._dotDotDot.length === 3)
                    this._dotDotDot = ""
                else
                    this._dotDotDot += "."

                this.message = this._messageBase + this._dotDotDot;
            }, this.intervalMilli);
        }, delayedDisplay)
    }

    public stop() {
        this.waiting = false;
        clearInterval(this._intervalId);
    }
}
