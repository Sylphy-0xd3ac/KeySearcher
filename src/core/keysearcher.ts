import Adapter from "./types/adapter";
import Config from "./types/config";
import fs from "node:fs";
import path from "node:path";
import { KeySearcher as KeySearcherType } from "./types/core";

class KeySearcher implements KeySearcherType {
  version: string = "0.0.1";
  adapters: Adapter[];
  keys: Map<string, string[]>;
  config: Config<Adapter[]>;

  constructor(config: Config<Adapter[]>) {
    this.adapters = [];
    this.keys = new Map();
    this.config = config;

    console.log(`██╗  ██╗███████╗██╗   ██╗███████╗███████╗ █████╗ ██████╗  ██████╗██╗  ██╗███████╗██████╗`);
    console.log(`██║ ██╔╝██╔════╝╚██╗ ██╔╝██╔════╝██╔════╝██╔══██╗██╔══██╗██╔════╝██║  ██║██╔════╝██╔══██╗`);
    console.log(`█████╔╝ █████╗   ╚████╔╝ ███████╗█████╗  ███████║██████╔╝██║     ███████║█████╗  ██████╔╝`);
    console.log(`██╔═██╗ ██╔══╝    ╚██╔╝  ╚════██║██╔══╝  ██╔══██║██╔══██╗██║     ██╔══██║██╔══╝  ██╔══██╗`);
    console.log(`██║  ██╗███████╗   ██║   ███████║███████╗██║  ██║██║  ██║╚██████╗██║  ██║███████╗██║  ██║`);
    console.log(`╚═╝  ╚═╝╚══════╝   ╚═╝   ╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝`);
    console.log(`KeySearcher ${this.version}`.padStart(89));
  }

  async start() {
    console.log("\n🚀 Starting KeySearcher...\n");

    console.log("📦 Initializing adapters...");
    this.adapters = await this.initalizeAdapters(this.config);
    console.log("✅ Adapters initialized:");
    this.adapters.forEach((adapter) => console.log(`   • ${adapter.name}`));

    console.log("\n🔍 Searching keys...");
    this.keys = await this.searchKeys(this.adapters);
    console.log("📋 Keys found:");
    Array.from(this.keys.entries()).forEach(([adapter, keys]) => {
      console.log(`   📁 ${adapter}:`);
      keys.forEach((key) => console.log(`      🔑 ${key}`));
    });

    console.log("\n🧪 Checking keys...");
    this.keys = await this.checkKeys(this.keys);
    console.log("✅ Valid keys:");
    Array.from(this.keys.entries()).forEach(([adapter, keys]) => {
      console.log(`   📁 ${adapter}:`);
      keys.forEach((key) => console.log(`      ✅ ${key}`));
    });

    console.log("\n🎉 Complete!");
    console.log("🏆 Found valid keys:");
    Array.from(this.keys.entries()).forEach(([adapter, keys]) => {
      console.log(`   📁 ${adapter}:`);
      keys.forEach((key) => console.log(`      🏅 ${key}`));
    });
    console.log();
  }

  async initalizeAdapters(config: Config<Adapter[]>) : Promise<Adapter[]> {
    const baseDir: string = config.baseDir;
    const adapterDir: string = config.adapterDir;
    const adapterFiles: string[] = fs.readdirSync(adapterDir);
    const adapters: Adapter[] = [];
    for (const adapterFile of adapterFiles) {
      const adapter: Adapter = await import(path.join(baseDir, adapterDir, adapterFile));
      await adapter.initialize(config[adapter.name]);
      adapters.push(adapter);
    }
    return adapters;
  }

  async searchKeys(adapters: Adapter[]) : Promise<Map<string, string[]>> {
    const keys: Map<string, string[]> = new Map();
    for (const adapter of adapters) {
      const result = await adapter.search();
      keys.set(adapter.name, result);
    }
    return keys;
  }

  async checkKeys(keys: Map<string, string[]>) : Promise<Map<string, string[]>> {
    const validKeys: Map<string, string[]> = new Map();
    
    for (const [adapterName, adapterKeys] of keys.entries()) {
      const adapter = this.adapters.find((adapter) => adapter.name === adapterName);
      if (adapter) {
        console.log(`📊 Checking ${adapterKeys.length} keys for ${adapterName}...`);
        
        const batchSize = 20;
        const validKeysForAdapter: string[] = [];
        
        for (let i = 0; i < adapterKeys.length; i += batchSize) {
          const batch = adapterKeys.slice(i, i + batchSize);
          const promises = batch.map(key => adapter.check(key).then(isValid => ({ key, isValid })));
          
          const results = await Promise.allSettled(promises);
          
          for (const result of results) {
            if (result.status === 'fulfilled' && result.value.isValid) {
              validKeysForAdapter.push(result.value.key);
            }
          }
        }
        
        validKeys.set(adapterName, validKeysForAdapter);
      }
    }
    
    return validKeys;
  }
}

export default KeySearcher;