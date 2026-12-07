import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Customer, NewCustomer } from '../model/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.gatewayUrl}/CUSTOMER-SERVICE/customers`;

  getCustomers() {
    return this.http.get<Customer[]>(this.url);
  }

  saveCustomer(customer: NewCustomer) {
    return this.http.post<Customer>(this.url, customer);
  }
}
