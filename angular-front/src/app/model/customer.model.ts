import { ListState } from './request-status.model';

export interface Customer {
  id: number;
  name: string;
  email: string;
}

export interface NewCustomer {
  name: string;
  email: string;
}

export type CustomerListState = ListState<Customer>;
