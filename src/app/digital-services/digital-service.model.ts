export interface DigitalServiceRecord {
  id: string;
  created_at: string;
  service_name: string;
}

export interface CreateDigitalServiceCommand {
  service_name: string;
}
