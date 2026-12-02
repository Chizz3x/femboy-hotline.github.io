/* eslint-disable no-var */
import { NModals } from '../components/modals/modals';

declare global {
  interface WindowEventMap {
    changeModals: CustomEvent<NModals.TModals>;
  }
}

// Options this app reads in the axios interceptor (src/index.ts).
//  - silent: never toast, even for a mutating request
//  - notify: toast even for a read
declare module 'axios' {
  export interface AxiosRequestConfig {
    silent?: boolean;
    notify?: boolean;
  }
}

export {};
