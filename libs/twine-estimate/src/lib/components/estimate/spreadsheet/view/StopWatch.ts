export class StopWatch {
  // Prefer begin/end to start/stop avoiding st
  begin() { 
    this.timeStart = Date.now();
  }

  end(message: string) { 
    this.timeEnd = Date.now();
    this.now = new Date(this.timeEnd);
    console.log(`${this.formatTime(this.now)}: ${message}, time used: ${this.timeEnd - this.timeStart} ms`);
  }

  private formatTime(d: Date): string {
    var h = this.addZero(d.getHours(), 2);
    var m = this.addZero(d.getMinutes(), 2);
    var s = this.addZero(d.getSeconds(), 2);
    var ms = this.addZero(d.getMilliseconds(), 3);
    return h + ":" + m + ":" + s + ":" + ms;
  }

  private addZero(x: number, n: number) {
    let s = x.toString();
    while (s.length < n) {
      s = "0" + s;
    }
    return s;
  }

  private timeStart: number;
  private timeEnd: number;
  private now: Date;
}