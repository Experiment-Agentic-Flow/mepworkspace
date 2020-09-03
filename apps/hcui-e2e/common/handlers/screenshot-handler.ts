import * as fs from 'fs';
import { Guid } from 'guid-typescript';
export class ScreenshotHandler {
  constructor() {}

  public async writeScreenShot(data) {
    const imageName = Guid.create().toString();
    const stream = fs.createWriteStream('./apps/hcui-e2e/reports/' + imageName + '.png');
    stream.write(new Buffer(data, 'base64'));
    stream.end();
  }
}
