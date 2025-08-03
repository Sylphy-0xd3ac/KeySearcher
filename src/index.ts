import KeySearcher from "./core/keysearcher";
import { load } from "js-yaml";
import fs from "node:fs";
import path from "node:path";

const config = load(fs.readFileSync("./config.yml", "utf8"));

if (!config.baseDir) {
  config.baseDir = path.dirname(import.meta.url);
}

const keySearcher = new KeySearcher(config);

keySearcher.start();
