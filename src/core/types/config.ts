import Adapter from "./adapter";

type Config<T extends Adapter[] = Adapter[]> = {
    baseDir: string;
    adapterDir: string;
} & {
    [K in T[number]['name']]: Record<string, any>;
};

export default Config;