import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    username: ['mor_2314', Validators.required],
    password: ['83r5^_', Validators.required],
  });

  constructor() {
    if (this.authService.isLoggedIn()) {
      this.router.navigateByUrl('/minha-conta');
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/minha-conta';
        this.router.navigateByUrl(returnUrl);
      },
      error: () => {
        this.error.set('Usuário ou senha inválidos. Confira os dados e tente novamente.');
        this.loading.set(false);
      },
    });
  }
}
