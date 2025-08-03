interface Adapter {
  name: string;
  initialize(config: Record<string, any> | undefined): Promise<void>;
  search(): Promise<string[]>;
  check(key: string): Promise<boolean>;
}

export default Adapter;