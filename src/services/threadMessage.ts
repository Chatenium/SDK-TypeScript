import {ThreadMessagesApi} from "../generated";

type OmitContactIdArg<T> = T extends (first: any, ...args: infer Rest) => infer R
    ? (...args: Rest) => R
    : T;

export type WrappedTMHandler<T> = {
    [K in keyof T]: T[K] extends (...args: any[]) => any ? OmitContactIdArg<T[K]> : T[K];
};

export function createTMWrapper(instance: ThreadMessagesApi, threadId: string): WrappedTMHandler<ThreadMessagesApi> {
    return new Proxy(instance, {
        get(target, prop, receiver) {
            const value = Reflect.get(target, prop, receiver);
            if (typeof value === 'function') {
                return (...args: any[]) => value.call(target, threadId, ...args);
            }
            return value;
        }
    }) as unknown as WrappedTMHandler<ThreadMessagesApi>;
}