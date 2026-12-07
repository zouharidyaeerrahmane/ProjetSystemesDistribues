import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, Observable, of } from 'rxjs';
import { CustomerListState } from '../model/customer.model';
import { RequestStatus } from '../model/request-status.model';
import { CustomerService } from '../services/customer-service';
import { httpErrorMessage } from '../services/http-error';

@Component({
  selector: 'app-customers',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './customers.html',
})
export class Customers {
  private readonly customerService = inject(CustomerService);
  readonly RequestStatus = RequestStatus;
  customers$: Observable<CustomerListState> = this.loadCustomers();

  refresh(): void {
    this.customers$ = this.loadCustomers();
  }

  private loadCustomers(): Observable<CustomerListState> {
    return this.customerService.getCustomers().pipe(
      map((data): CustomerListState => ({ status: RequestStatus.SUCCESS, data })),
      catchError((error: unknown) =>
        of<CustomerListState>({
          status: RequestStatus.ERROR,
          errorMessage: httpErrorMessage(error),
        }),
      ),
    );
  }
}
