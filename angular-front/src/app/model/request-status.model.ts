export enum RequestStatus {
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type ListState<T> =
  | { status: RequestStatus.SUCCESS; data: T[] }
  | { status: RequestStatus.ERROR; errorMessage: string };
