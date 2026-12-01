import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../../core/auth/auth';
import { DoraMascotComponent } from '../../shared/components/dora-mascot/dora-mascot.component';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DoraMascotComponent],
  selector: 'app-main-layout',
  styleUrl: './main-layout.scss',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  readonly auth = inject(Auth);
  private readonly router = inject(Router);

  onLogout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
