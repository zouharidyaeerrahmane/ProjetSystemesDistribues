import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoadingIndicator } from './loading-indicator/loading-indicator';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, LoadingIndicator],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
