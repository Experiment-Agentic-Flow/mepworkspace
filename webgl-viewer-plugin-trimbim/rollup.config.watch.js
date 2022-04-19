import watchSettings from "../../config/rollup.config.watch";
import { input } from "./rollup.config.build";

watchSettings.forEach(setting => setting.input = input);

export default watchSettings;
