import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Account, NewAccount } from '../model/account.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.gatewayUrl}/EBANK-SERVICE/accounts`;

  getAccounts() {
    return this.http.get<Account[]>(this.url);
  }

  saveAccount(account: NewAccount) {
    return this.http.post<Account>(this.url, account);
  }
}
