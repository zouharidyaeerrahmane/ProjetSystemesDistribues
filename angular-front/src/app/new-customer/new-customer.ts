import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, minLength, required, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { NewCustomer as NewCustomerModel } from '../model/customer.model';
import { CustomerService } from '../services/customer-service';
import { httpErrorMessage } from '../services/http-error';

@Component({
  selector: 'app-new-customer',
  imports: [FormField, RouterLink],
  templateUrl: './new-customer.html',
})
export class NewCustomer {
  private readonly customerService = inject(CustomerService);
  readonly successMessage = signal('');
  readonly errorMessage = signal('');
  readonly customerModel = signal<NewCustomerModel>({ name: '', email: '' });
  readonly customerForm = form(this.customerModel, (fields) => {
    required(fields.name, { message: 'Le nom est obligatoire.' });
    minLength(fields.name, 2, { message: 'Le nom doit contenir au moins 2 caractères.' });
    required(fields.email, { message: 'L’email est obligatoire.' });
    email(fields.email, { message: 'L’adresse email est invalide.' });
  });

  async save(event: Event): Promise<void> {
    event.preventDefault();
    this.successMessage.set('');
    this.errorMessage.set('');

    await submit(this.customerForm, async () => {
      try {
        const customer = await firstValueFrom(
          this.customerService.saveCustomer({ ...this.customerModel() }),
        );
        this.successMessage.set(`Le client ${customer.name} (ID ${customer.id}) a été créé.`);
        this.customerForm().reset({ name: '', email: '' });
        return undefined;
      } catch (error: unknown) {
        this.errorMessage.set(httpErrorMessage(error));
        return undefined;
      }
    });
  }
}
