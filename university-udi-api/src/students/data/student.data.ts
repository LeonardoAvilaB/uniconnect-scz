import type { Student } from '../interfaces/student.interface';

export const STUDENTS: Student[] = [
    {
        id: 1,
        nombres: 'Leonardo',
        apellidos: 'Avila Bejarano',
        matricula: 'UDI-2022-0046',
        carrera: 'Ingeniería en Sistemas',
        semestre: 5,
        promedio: 8.5,
        documento: '123456789',
        email: 'leonardo.avila@university.edu',
        estado: 'ACTIVO'
    },
    {
        id: 2,
        nombres: 'María',
        apellidos: 'Gómez Arteaga',
        matricula: 'UDI-2024-0045',
        carrera: 'Medicina',
        semestre: 3,
        promedio: 9.0,
        documento: '987654321',
        email: 'maria.gomez@university.edu',
        estado: 'ACTIVO'
    },
    {
        id: 3,
        nombres: 'Carlos',
        apellidos: 'Ramírez Vaca',
        matricula: 'UDI-2023-0044',
        carrera: 'Derecho',
        semestre: 7,
        promedio: 7.5,
        documento: '456789123',
        email: 'carlos.ramirez@university.edu',
        estado: 'ACTIVO'
    },
    {
        id: 4,
        nombres: 'Ana',
        apellidos: 'López Martínez',
        matricula: 'UDI-2019-0041',
        carrera: 'Psicología',
        semestre: 6,
        promedio: 8.0,
        documento: '321654987',
        email: 'ana.lopez@university.edu',
        estado: 'GRADUADO'
    },
    {
        id: 5,
        nombres: 'José',
        apellidos: 'Hernández Torres',
        matricula: 'UDI-2020-0040',
        carrera: 'Arquitectura',
        semestre: 4,
        promedio: 7.8,
        documento: '654987321',
        email: 'jose.hernandez@university.edu',
        estado: 'INACTIVO'
    }
];