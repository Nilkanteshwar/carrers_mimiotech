import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { supabase } from '../supabase.client';
import { FormsModule } from '@angular/forms'; 

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  
  candidates: any[] = [];
  filteredCandidates: any[] = [];
  activeFilter: string = "all";
  selectedCandidate: any = null;

  // NEW: Experience filter dropdown options
  experienceFilterOptions = [
    "All",
    "Less than 1 year",
    "1 - 2 years",
    "2 - 3 years",
    "3 - 4 years",
    "4 - 5 years",
    "5 - 6 years",
    "6 - 7 years",
    "7 - 8 years",
    "8 - 9 years",
    "9 - 10 years",
    "10 - 11 years",
    "11 - 12 years",
    "12 - 13 years",
    "13 - 14 years",
    "14 - 15 years",
    "15 - 16 years",
    "16 - 17 years",
    "17 - 18 years",
    "18 - 19 years",
    "19 - 20 years",
    "20 - 21 years",
    "21 - 22 years",
    "22 - 23 years",
    "23 - 24 years",
    "24 - 25 years"
  ];

  selectedExperience: string = "All";
  selectedSort: string = "recent";

  async ngOnInit() {
    await this.loadCandidates();
  }

  async loadCandidates() {
    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) {
      this.candidates = data || [];
      this.applyAllFilters();
    }
  }

  // VIEW DETAILS
  viewCandidate(c: any) {
    this.selectedCandidate = c;
  }

  // EXISTING STATUS FILTER BUTTONS
  applyFilter(filter: string) {
    this.activeFilter = filter;
    this.applyAllFilters();
  }

  // NEW: Combined filtering (experience + status + sort)
  applyAllFilters() {
    let data = [...this.candidates];

    // Status filters
    if (this.activeFilter === "bookmarked") {
      data = data.filter(c => c.is_bookmarked);
    } else if (this.activeFilter === "selected") {
      data = data.filter(c => c.status === 1);
    } else if (this.activeFilter === "rejected") {
      data = data.filter(c => c.status === 0);
    } else {
      data = data.filter(c => c.status === 5); // Your original rule
    }

    // Experience filter
    if (this.selectedExperience !== "All") {
      data = data.filter(c => c.experience === this.selectedExperience);
    }

    // Sort filter
    if (this.selectedSort === "recent") {
      data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else {
      data.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }

    this.filteredCandidates = data;
  }

  async toggleBookmark(c: any) {
    const newValue = !c.is_bookmarked;

    if (newValue) {
      await supabase.from('candidates')
        .update({ is_bookmarked: false })
        .neq('id', c.id);

      this.candidates.forEach(candidate => {
        if (candidate.id !== c.id) {
          candidate.is_bookmarked = false;
        }
      });
    }

    const { error } = await supabase
      .from('candidates')
      .update({ is_bookmarked: newValue })
      .eq('id', c.id);

    if (!error) {
      c.is_bookmarked = newValue;
      this.applyAllFilters();
    }
  }

  async updateStatus(c: any, status: number) {
    const { error } = await supabase
      .from('candidates')
      .update({ status })
      .eq('id', c.id);

    if (!error) {
      c.status = status;
      this.applyAllFilters();
    }
  }
}
