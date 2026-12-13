import {CascadeApi} from "../generated";

const EXCLUDED_METHODS = [
    'createCascade',
    'getCascades',
    'cascadeDiscovery',
    'getCascadeFromInvite',
    'joinCascadeFromInvite',
    'joinPublicCascade'
] as const;
type ExcludedMethods = typeof EXCLUDED_METHODS[number];
const excludeSet = new Set<string>(EXCLUDED_METHODS);

type OmitCascadeIdArgs<T> = T extends (first: any, ...args: infer Rest) => infer R
    ? (...args: Rest) => R
    : T;

export type WrappedCascadeHandler<T> = {
    [K in keyof T]: K extends ExcludedMethods
        ? T[K]
        : T[K] extends (...args: any[]) => any
            ? OmitCascadeIdArgs<T[K]>
            : T[K];
};

export function createCascadeWrapper(
    instance: CascadeApi,
    cascadeId: string
): WrappedCascadeHandler<CascadeApi> {
    return new Proxy(instance, {
        get(target, prop, receiver) {
            const value = Reflect.get(target, prop, receiver);
            if (typeof value === 'function' && !excludeSet.has(prop as string)) {
                return (...args: any[]) => value.call(target, cascadeId, ...args);
            }
            return value;
        }
    }) as unknown as WrappedCascadeHandler<CascadeApi>;
}