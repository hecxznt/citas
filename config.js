// Configuración de profesiones y sus estilos
const professions = {
    barbero: {
        name: 'Barbero',
        icon: '💈',
        primaryColor: '#8B4513',
        secondaryColor: '#D2691E',
        lightColor: '#DEB887',
        description: 'Servicios profesionales de barbería',
        defaultServices: [
            { name: 'Corte de cabello', price: 25, duration: 30 },
            { name: 'Afeitado', price: 15, duration: 20 },
            { name: 'Corte + Barba', price: 35, duration: 40 }
        ]
    },
    estilista: {
        name: 'Estilista',
        icon: '💇',
        primaryColor: '#FF1493',
        secondaryColor: '#FF69B4',
        lightColor: '#FFB6D9',
        description: 'Cortes y peinados profesionales',
        defaultServices: [
            { name: 'Corte de cabello', price: 30, duration: 45 },
            { name: 'Peinado', price: 25, duration: 40 },
            { name: 'Corte + Peinado', price: 50, duration: 60 }
        ]
    },
    peluqueria: {
        name: 'Peluquería',
        icon: '✂️',
        primaryColor: '#9370DB',
        secondaryColor: '#BA55D3',
        lightColor: '#DDA0DD',
        description: 'Servicios completos de peluquería',
        defaultServices: [
            { name: 'Corte', price: 25, duration: 30 },
            { name: 'Tinte', price: 50, duration: 90 },
            { name: 'Paquete completo', price: 80, duration: 120 }
        ]
    },
    manicura: {
        name: 'Manicura',
        icon: '💅',
        primaryColor: '#FF6B9D',
        secondaryColor: '#FFB6D9',
        lightColor: '#FFC0CB',
        description: 'Manicura y pedicura profesional',
        defaultServices: [
            { name: 'Manicura', price: 20, duration: 30 },
            { name: 'Pedicura', price: 25, duration: 40 },
            { name: 'Manicura + Pedicura', price: 40, duration: 60 }
        ]
    },
    masaje: {
        name: 'Masajista',
        icon: '💆',
        primaryColor: '#20B2AA',
        secondaryColor: '#48D1CC',
        lightColor: '#AFEEEE',
        description: 'Terapia y masajes relajantes',
        defaultServices: [
            { name: 'Masaje relajante', price: 40, duration: 60 },
            { name: 'Masaje terapéutico', price: 50, duration: 60 },
            { name: 'Paquete 3 sesiones', price: 120, duration: 180 }
        ]
    },
    dentista: {
        name: 'Dentista',
        icon: '🦷',
        primaryColor: '#4169E1',
        secondaryColor: '#6495ED',
        lightColor: '#B0C4DE',
        description: 'Servicios dentales profesionales',
        defaultServices: [
            { name: 'Consulta', price: 50, duration: 30 },
            { name: 'Limpieza dental', price: 80, duration: 45 },
            { name: 'Extracción', price: 100, duration: 30 }
        ]
    },
    cosmetologa: {
        name: 'Cosmetóloga',
        icon: '💄',
        primaryColor: '#DC143C',
        secondaryColor: '#FF6347',
        lightColor: '#FFA07A',
        description: 'Tratamientos de belleza',
        defaultServices: [
            { name: 'Facial básico', price: 40, duration: 45 },
            { name: 'Limpieza profunda', price: 55, duration: 60 },
            { name: 'Tratamiento completo', price: 80, duration: 90 }
        ]
    },
    coach: {
        name: 'Coach',
        icon: '🎯',
        primaryColor: '#FFB90F',
        secondaryColor: '#FFA500',
        lightColor: '#FFD700',
        description: 'Coaching y asesoramiento',
        defaultServices: [
            { name: 'Sesión individual', price: 60, duration: 60 },
            { name: 'Paquete 5 sesiones', price: 250, duration: 300 },
            { name: 'Consultoría especial', price: 150, duration: 120 }
        ]
    }
};

// Horarios predeterminados (Lunes a Viernes: 9am-6pm, Sábado: 9am-2pm)
const defaultSchedule = {
    monday: { start: '09:00', end: '18:00', working: true },
    tuesday: { start: '09:00', end: '18:00', working: true },
    wednesday: { start: '09:00', end: '18:00', working: true },
    thursday: { start: '09:00', end: '18:00', working: true },
    friday: { start: '09:00', end: '18:00', working: true },
    saturday: { start: '09:00', end: '14:00', working: true },
    sunday: { start: '09:00', end: '14:00', working: false }
};
