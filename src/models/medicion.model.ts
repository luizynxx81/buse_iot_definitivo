
export interface Medicion {
  id: number;
  created_at: string;
  device_id: string;
  datos_sensor: {
    distancia_cm: number;
    alerta: boolean;
  };
}
