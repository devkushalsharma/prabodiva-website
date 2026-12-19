
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  readonly currentYear = new Date().getFullYear();

  registerForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      fullName: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]],

      email: ['', [
        Validators.required,
        Validators.email,
        Validators.maxLength(254)
      ]],

      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/
        )
      ]],

      confirmPassword: ['', Validators.required]

    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  onRegister(): void {

    if (this.loading) {
      return;
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();

      Swal.fire({
        icon: 'warning',
        title: 'Check your information',
        text: 'Please complete all fields correctly before continuing.',
        confirmButtonColor: '#3984C6'
      });

      return;
    }

    this.loading = true;

    const request = {
      fullName: this.registerForm.get('fullName')?.value.trim(),
      email: this.registerForm.get('email')?.value.trim(),
      password: this.registerForm.get('password')?.value
    };

    this.authService.register(request).subscribe({

      next: () => {
        this.loading = false;

        Swal.fire({
          icon: 'success',
          title: 'Account created!',
          text: 'Your PRABODIVA account is ready. Please sign in to continue.',
          confirmButtonText: 'Continue to Login',
          confirmButtonColor: '#3984C6',
          allowOutsideClick: false
        }).then(() => {
          this.router.navigate(['/login']);
        });
      },

      error: (error) => {
        this.loading = false;

        const errors = error.error?.errors;

        const message =
          error.error?.message ||
          (errors
            ? Object.values(errors).flat().join(' ')
            : null) ||
          error.error?.title ||
          'Registration failed. Please try again.';

        Swal.fire({
          icon: 'error',
          title: 'Registration unsuccessful',
          text: message,
          confirmButtonColor: '#3984C6'
        });
      }
    });
  }
}
