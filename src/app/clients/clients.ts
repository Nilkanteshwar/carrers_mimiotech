import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { supabase } from '../supabase.client';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './clients.html',
  styleUrls: ['./clients.css']
})
export class Clients implements OnInit {

  clients: any[] = [];
  clientForm: any;

  selectedClient: any = null;
  assignedCandidates: any[] = [];

  constructor(private fb: FormBuilder, private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {
    this.clientForm = this.fb.group({
      name: ['', Validators.required]
    });
  }

  async ngOnInit() {
    await this.loadClients();
  }

  async loadClients() {
    const { data, error } = await supabase.from('clients').select('*');
    if (!error) this.clients = data || [];
  }

  async addClient() {
    if (this.clientForm.invalid) {
      alert("Enter client name!");
      return;
    }

    const { error } = await supabase.from('clients').insert([
      { name: this.clientForm.value.name }
    ]);

    if (!error) {
      alert("Client added!");
      this.clientForm.reset();
      this.loadClients();
    }
  }

  async openClient(c: any) {
    this.selectedClient = c;

    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .eq('client_id', c.id);

    this.assignedCandidates = !error ? data || [] : [];
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('loggedIn');
    }
    this.router.navigate(['/login']);
  }
}
