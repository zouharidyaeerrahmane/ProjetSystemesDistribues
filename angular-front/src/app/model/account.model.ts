import { Customer } from './customer.model';
import { RequestStatus } from './request-status.model';

export interface Account {
  id: string;
  balance: number;
  createdAt: string;
  type: string;
  customerId: number;
  customer?: Customer | null;
}

export interface NewAccount {
  balance: number;
  type: string;
  customerId: number;
}

export type AccountListState =
  | { status: RequestStatus.SUCCESS; accounts: Account[] }
  | { status: RequestStatus.ERROR; errorMessage: string };
