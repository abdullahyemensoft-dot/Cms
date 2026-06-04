import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly dashboard = inject(DashboardService);
  readonly stats = this.dashboard.stats;
  readonly recentPosts = this.dashboard.recentPosts;
  readonly recentProducts = this.dashboard.recentProducts;
}
