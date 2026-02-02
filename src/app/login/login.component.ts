import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username: string = '';
  password: string = '';

  constructor(private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {}

  onLogin() {
    if (this.username === 'admin' && this.password === 'mimio123') {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('loggedIn', 'true');
      }
      this.router.navigate(['/dashboard']);
    } else {
      alert('Invalid username or password');
    }
  }
}