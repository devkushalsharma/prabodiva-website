
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {

  stats = [
    {
      title: 'Total Resumes',
      value: 3,
      change: 'Manage your profiles',
      icon: '▤',
      color: 'purple'
    },
    {
      title: 'Jobs Tracked',
      value: 24,
      change: 'Opportunities saved',
      icon: '▣',
      color: 'blue'
    },
    {
      title: 'Applications Sent',
      value: 12,
      change: 'Keep applying',
      icon: '➤',
      color: 'green'
    },
    {
      title: 'Average ATS Score',
      value: '86%',
      change: 'Across analyzed resumes',
      icon: '◈',
      color: 'orange'
    }
  ];

  recentApplications = [
    {
      company: 'Tech Solutions',
      role: '.NET Backend Developer',
      date: 'Dec 15, 2026',
      status: 'Interview',
      score: 92
    },
    {
      company: 'Innovate Labs',
      role: 'Full Stack Developer',
      date: 'Dec 13, 2026',
      status: 'Applied',
      score: 85
    },
    {
      company: 'Cloud Systems',
      role: 'ASP.NET Core Developer',
      date: 'Dec 11, 2026',
      status: 'Under Review',
      score: 78
    }
  ];

}
