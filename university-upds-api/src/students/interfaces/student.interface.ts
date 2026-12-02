export interface Student {
  stuId: number;
  stuCodigo: string; 
  stuNombres: string;
  stuApPaterno: string; 
  stuApMaterno: string;
  stuCarrera: {
    carCodigo: string;
    carNombre: string;
  };
  stuSemestre: number;
  stuPromedio: number; 
  stuCi: string;
  stuCorreo: string;
  stuEstado: 'A' | 'I' | 'G'; 
  stuFechaIngreso: string; 
}
