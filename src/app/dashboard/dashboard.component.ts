import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { supabase } from '../supabase.client';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  candidates: any[] = [];
  filteredCandidates: any[] = [];
  activeFilter: string = "all";
  selectedCandidate: any = null;
  clients: any[] = [];
  selectedClientId: any = null;
  selectedClient: { [key: string]: any } = {};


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

  constructor(private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {}

  async ngOnInit() {
    await this.loadClients();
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
async loadClients() {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Client Load Error:", error);
  } else {
    console.log("Loaded Clients:", data);
    this.clients = data || [];
  }
}
async assignCandidate(c: any) {
  if (c.assigned_client_id) {
    alert("This candidate is already assigned to a client!");
    return;
  }

  const clientId = this.selectedClient[c.id];
  if (!clientId) {
    alert("Please select a client.");
    return;
  }

  const { error } = await supabase
    .from('candidates')
    .update({ assigned_client_id: clientId })
    .eq('id', c.id);

  if (error) {
    alert("Assignment failed: " + error.message);
    return;
  }

  c.assigned_client_id = clientId; // update UI
  alert("Candidate assigned successfully!");
}


async assignToClient(candidate: any) {
  if (!this.selectedClientId) {
    alert("Please select a client first!");
    return;
  }

  const { error } = await supabase
    .from('candidates')
    .update({ client_id: this.selectedClientId })
    .eq('id', candidate.id);

  if (error) {
    alert("Error assigning!");
  } else {
    alert("Assigned successfully!");
    this.selectedClientId = null;
    this.loadCandidates(); // refresh list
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

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('loggedIn');
    }
    this.router.navigate(['/login']);
  }
}
