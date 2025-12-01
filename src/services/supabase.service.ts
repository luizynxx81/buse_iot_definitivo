
import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, PostgrestSingleResponse } from '@supabase/supabase-js';
import { environment } from '../environments/environment';
import { Medicion } from '../models/medicion.model';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  async getDistanceMeasurements(): Promise<PostgrestSingleResponse<Medicion[]>> {
    const response = await this.supabase
      .from('mediciones_distancia')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    
    return response;
  }
}
