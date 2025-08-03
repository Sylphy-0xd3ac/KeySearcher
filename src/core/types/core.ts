import Adapter from "./adapter";
import Config from "./config";

export interface KeySearcher {
  version: string;
  adapters: Adapter[];
  keys: Map<string, string[]>;
  config: Config<Adapter[]>;
  start(): Promise<void>;
  initalizeAdapters(config: Config<Adapter[]>): Promise<Adapter[]>;
  searchKeys(adapters: Adapter[]): Promise<Map<string, string[]>>;
  checkKeys(keys: Map<string, string[]>): Promise<Map<string, string[]>>;
}
