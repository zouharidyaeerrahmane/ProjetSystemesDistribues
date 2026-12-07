import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, min, minLength, required, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { catchError, firstValueFrom, map, Observable, of } from 'rxjs';
import { NewAccount as NewAccountModel } from '../model/account.model';
import { CustomerListState } from '../model/customer.model';
import { RequestStatus } from '../model/request-status.model';
import { AccountService } from '../services/account-service';
import { CustomerService } from '../services/customer-service';
import { httpErrorMessage } from '../services/http-error';

@Component({
  selector: 'app-new-account',
  imports: [AsyncPipe, FormField, RouterLink],
  templateUrl: './new-account.html',
})
export class NewAccount {
  private readonly accountService = inject(AccountService);
  private readonly customerService = inject(CustomerService);
  readonly RequestStatus = RequestStatus;
  readonly successMessage = signal('');
  readonly errorMessage = signal('');
  // Un select natif utilise une chaîne ; la conversion en ID numérique se fait à l'envoi.
  readonly accountModel = signal<Omit<NewAccountModel, 'customerId'> & { customerId: string }>({
    balance: 1000,
    type: 'Current Account',
    customerId: '',
  });
  readonly accountForm = form(this.accountModel, (fields) => {
    required(fields.balance, { message: 'Le solde est obligatoire.' });
    min(fields.balance, 1000, { message: 'Le solde doit être au minimum de 1 000.' });
    required(fields.type, { message: 'Le type est obligatoire.' });
    minLength(fields.type, 4, { message: 'Le type doit contenir au moins 4 caractères.' });
    required(fields.customerId, { message: 'Sélectionnez un client.' });
    min(fields.customerId, 1, { message: 'Sélectionnez un client.' });
  });
  customers$: Observable<CustomerListState> = this.loadCustomers();

  refreshCustomers(): void {
    this.customers$ = this.loadCustomers();
  }

  async save(event: Event): Promise<void> {
    event.preventDefault();
    this.successMessage.set('');
    this.errorMessage.set('');

    await submit(this.accountForm, async () => {
      try {
        const account = await firstValueFrom(
          this.accountService.saveAccount({
            ...this.accountModel(),
            customerId: Number(this.accountModel().customerId),
          }),
        );
        this.successMessage.set(`Le compte ${account.id} a été créé.`);
        this.accountForm().reset({ balance: 1000, type: 'Current Account', customerId: '' });
        return undefined;
      } catch (error: unknown) {
        this.errorMessage.set(httpErrorMessage(error));
        return undefined;
      }
    });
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
