import { Component, inject } from '@angular/core';
 import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth} from '../../app/services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
private authService = inject(Auth);
  private router = inject(Router);

username: string = '';
password: string = '';
showPassword: boolean = false;
errorMessage: string = '';

  login() {
    this.authService.login({
      username: this.username,
      password: this.password
    }).subscribe({
      next: () => {
        this.router.navigate(['/admin/dashboard']);
      },
      error: () => {
        this.errorMessage = 'Invalid username or password';
      }
    });
  }

  registerRoute(){
    this.router.navigate(['admin/register'])
  }
}

