import {ThreadMessagesApi} from "../generated";

type OmitFirstTwoArgs<T> = T extends (first: any, second: any, ...args: infer Rest) => infer R
    ? (...args: Rest) => R
    : T;

export type WrappedTMHandler<T> = {
    [K in keyof T]: T[K] extends (...args: any[]) => any ? OmitFirstTwoArgs<T[K]> : T[K];
};

export function createTMWrapper(
    instance: ThreadMessagesApi,
    cascadeId: string,
    threadId: string
): WrappedTMHandler<ThreadMessagesApi> {
    return new Proxy(instance, {
        get(target, prop, receiver) {
            const value = Reflect.get(target, prop, receiver);
            if (typeof value === 'function') {
                return (...args: any[]) => value.call(target, cascadeId, threadId, ...args);
            }
            return value;
        }
    }) as unknown as WrappedTMHandler<ThreadMessagesApi>;
}