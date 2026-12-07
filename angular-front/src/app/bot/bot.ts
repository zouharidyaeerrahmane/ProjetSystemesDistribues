import { AsyncPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MarkdownComponent } from 'ngx-markdown';
import { finalize, Observable } from 'rxjs';
import { ChatState } from '../model/chat.model';
import { BotService } from '../services/bot-service';

@Component({
  selector: 'app-bot',
  imports: [AsyncPipe, FormsModule, MarkdownComponent],
  templateUrl: './bot.html',
})
export class Bot {
  private readonly botService = inject(BotService);
  query = '';
  streaming = true;
  readonly isAsking = signal(false);
  response$?: Observable<ChatState>;

  ask(): void {
    if (!this.query.trim() || this.isAsking()) {
      return;
    }

    const query = this.query.trim();
    const streaming = this.streaming;
    this.isAsking.set(true);
    this.response$ = (
      streaming ? this.botService.askAgentStream(query) : this.botService.askAgent(query)
    ).pipe(finalize(() => this.isAsking.set(false)));
  }
}
