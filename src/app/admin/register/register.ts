import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
// import { Auth} from '../../services/auth';
import { Tea } from '../../services/tea';
@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private teaService = inject(Tea);
  private router = inject(Router);

  username: string = '';
  password: string = '';
  confirmPassword: string = '';
  // registrationKey: string = '';

  showPassword: boolean = false;
  loading: boolean = false;

  errorMessage: string = '';
  successMessage: string = '';

  register(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.username.trim() ||
        !this.password ||
        !this.confirmPassword ) {

      this.errorMessage = 'Please fill all fields';
      return;
    }

    if (this.password.length < 8) {
      this.errorMessage =
        'Password must contain at least 8 characters';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    const payload = {
      username: this.username.trim(),
      password: this.password,
      // registrationKey: this.registrationKey
    };

    this.loading = true;

    this.teaService.register(payload).subscribe({

      next: (response: any) => {

        this.loading = false;

        alert('Registration successful');

        this.router.navigate(['/admin/login']);

      },

      error: (error) => {

        this.loading = false;

        this.errorMessage =
          error.error?.message || 'Registration failed';

        console.error('Registration failed:', error.status);

      }

    });

  }

  

}