import { AsyncPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, Observable, of } from 'rxjs';
import { AccountListState } from '../model/account.model';
import { RequestStatus } from '../model/request-status.model';
import { AccountService } from '../services/account-service';
import { httpErrorMessage } from '../services/http-error';

@Component({
  selector: 'app-accounts',
  imports: [AsyncPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './accounts.html',
})
export class Accounts {
  private readonly accountService = inject(AccountService);
  readonly RequestStatus = RequestStatus;
  accounts$: Observable<AccountListState> = this.loadAccounts();

  refresh(): void {
    this.accounts$ = this.loadAccounts();
  }

  private loadAccounts(): Observable<AccountListState> {
    return this.accountService.getAccounts().pipe(
      map((accounts): AccountListState => ({ status: RequestStatus.SUCCESS, accounts })),
      catchError((error: unknown) =>
        of<AccountListState>({
          status: RequestStatus.ERROR,
          errorMessage: httpErrorMessage(error),
        }),
      ),
    );
  }
}
